import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '@core/database/prisma.service';
import { RedisService } from '@core/redis/redis.service';
import { Argon2HasherService } from '@core/security/argon2-hasher.service';
import { env } from '@config/env.config';

export interface LoginParams {
  login: string;
  senha: string;
  ip?: string;
  userAgent?: string;
}

@Injectable()
export class LoginUseCase {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly hasher: Argon2HasherService,
    private readonly jwtService: JwtService,
  ) {}

  async execute({ login, senha, ip, userAgent }: LoginParams) {
    const user = await this.prisma.readClient.usuario.findFirst({
      where: {
        OR: [{ login }, { email: login }],
        deletadoEm: null,
      },
      include: {
        perfis: {
          include: {
            perfil: true,
          },
        },
      },
    });

    if (!user || user.inativo) {
      throw new UnauthorizedException('Credenciais inválidas ou usuário inativo');
    }

    const isPasswordValid = await this.hasher.verify(user.senha, senha);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    // Accumulate permissions from all assigned profiles
    const permissionsSet = new Set<string>();
    for (const up of user.perfis) {
      if (up.perfil && up.perfil.permissoes && Array.isArray(up.perfil.permissoes)) {
        for (const perm of up.perfil.permissoes) {
          if (typeof perm === 'string') {
            permissionsSet.add(perm);
          }
        }
      }
    }

    const permissionsArray = Array.from(permissionsSet);
    await this.redis.setPermissions(user.id, permissionsArray);

    // Issue Tokens
    const payload = { sub: user.id, email: user.email };
    const accessToken = await this.jwtService.signAsync(payload, {
      secret: env.JWT_SECRET,
      expiresIn: '1d',
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: env.JWT_SECRET,
      expiresIn: '7d',
    });

    const tokenHash = await this.hasher.hash(refreshToken);
    const expiraEm = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // Create UsuarioSession Audit Entry
    await this.prisma.writeClient.usuarioSession.create({
      data: {
        usuarioId: user.id,
        tokenHash,
        ip: ip || '127.0.0.1',
        userAgent: userAgent || 'Unknown',
        expiraEm,
        ativo: true,
      },
    });

    return {
      accessToken,
      refreshToken,
      usuario: {
        id: user.id,
        nome: user.nome,
        login: user.login,
        email: user.email,
      },
    };
  }
}
