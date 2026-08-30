import {
  Controller,
  Post,
  Body,
  Req,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { FastifyRequest } from 'fastify';
import { LoginUseCase } from '../use-cases/login.use-case';
import { RefreshTokenUseCase } from '../use-cases/refresh-token.use-case';
import { LogoutUseCase } from '../use-cases/logout.use-case';
import { JwtAuthGuard } from '@core/security/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly refreshTokenUseCase: RefreshTokenUseCase,
    private readonly logoutUseCase: LogoutUseCase,
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: Record<string, any>, @Req() req: FastifyRequest) {
    const ip = req.ip || (req.headers['x-forwarded-for'] as string);
    const userAgent = req.headers['user-agent'];

    const data = await this.loginUseCase.execute({
      login: body.login || body.email,
      senha: body.senha || body.password,
      ip,
      userAgent,
    });

    return {
      message: 'Login realizado com sucesso',
      data,
    };
  }

  @Post('refresh_token')
  @HttpCode(HttpStatus.OK)
  async refreshToken(@Body() body: Record<string, any>, @Req() req: FastifyRequest) {
    const ip = req.ip || (req.headers['x-forwarded-for'] as string);
    const userAgent = req.headers['user-agent'];

    const data = await this.refreshTokenUseCase.execute(body.refreshToken, ip, userAgent);

    return {
      message: 'Token renovado com sucesso',
      data,
    };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: FastifyRequest) {
    const userId = (req as any).user?.userId || (req as any).user?.sub;
    const data = await this.logoutUseCase.execute(userId);

    return {
      message: 'Logout realizado com sucesso',
      data,
    };
  }
}
