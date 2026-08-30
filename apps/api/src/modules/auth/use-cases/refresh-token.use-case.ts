import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '@core/database/prisma.service';
import { Argon2HasherService } from '@core/security/argon2-hasher.service';
import { env } from '@config/env.config';

@Injectable()
export class RefreshTokenUseCase {
  constructor(
    private readonly prisma: PrismaService,
    private readonly hasher: Argon2HasherService,
    private readonly jwtService: JwtService,
  ) {}

  async execute(refreshToken: string, ip?: string, userAgent?: string) {
    let payload: any;
    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: env.JWT_SECRET,
      });
    } catch {
      throw new UnauthorizedException('Refresh token inválido ou expirado');
    }

    const user = await this.prisma.readClient.usuario.findUnique({
      where: { id: payload.sub },
    });

    if (!user || user.inativo || user.deletadoEm) {
      throw new UnauthorizedException('Usuário inválido ou inativo');
    }

    const activeSessions = await this.prisma.readClient.usuarioSession.findMany({
      where: {
        usuarioId: user.id,
        ativo: true,
        expiraEm: { gt: new Date() },
      },
    });

    let matchedSession: any = null;
    for (const session of activeSessions) {
      const matches = await this.hasher.verify(session.tokenHash, refreshToken);
      if (matches) {
        matchedSession = session;
        break;
      }
    }

    if (!matchedSession) {
      throw new UnauthorizedException('Sessão expirada ou revogada');
    }

    // Generate new tokens
    const tokenPayload = { sub: user.id, email: user.email };
    const newAccessToken = await this.jwtService.signAsync(tokenPayload, {
      secret: env.JWT_SECRET,
      expiresIn: '1d',
    });

    const newRefreshToken = await this.jwtService.signAsync(tokenPayload, {
      secret: env.JWT_SECRET,
      expiresIn: '7d',
    });

    const newTokenHash = await this.hasher.hash(newRefreshToken);
    const expiraEm = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // Invalidate old session & create new session
    await this.prisma.writeClient.$transaction([
      this.prisma.writeClient.usuarioSession.update({
        where: { id: matchedSession.id },
        data: { ativo: false },
      }),
      this.prisma.writeClient.usuarioSession.create({
        data: {
          usuarioId: user.id,
          tokenHash: newTokenHash,
          ip: ip || matchedSession.ip,
          userAgent: userAgent || matchedSession.userAgent,
          expiraEm,
          ativo: true,
        },
      }),
    ]);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }
}
