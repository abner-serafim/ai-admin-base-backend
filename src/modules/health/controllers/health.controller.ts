import { Controller, Get, HttpException, HttpStatus } from '@nestjs/common';
import { CheckHealthUseCase } from '../use-cases/check-health.use-case';

@Controller('health')
export class HealthController {
  constructor(private readonly checkHealthUseCase: CheckHealthUseCase) {}

  @Get()
  async check() {
    const result = await this.checkHealthUseCase.execute();

    if (result.status !== 'ok') {
      throw new HttpException(
        {
          error: 'Service Unavailable',
          message: 'Falha na conexão com serviços de infraestrutura',
          details: result.services,
        },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    return {
      message: 'Serviços operacionais',
      data: result,
    };
  }
}
