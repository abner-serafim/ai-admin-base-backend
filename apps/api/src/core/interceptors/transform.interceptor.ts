import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { FastifyReply, FastifyRequest } from 'fastify';
import { ApiSuccessResponse, PaginationMeta } from '@shared/contracts';

export type ResponseEnvelope<T> = ApiSuccessResponse<T>;

@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, ApiSuccessResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiSuccessResponse<T>> {
    const ctx = context.switchToHttp();
    const response = ctx.getResponse<FastifyReply>();
    const request = ctx.getRequest<FastifyRequest>();

    const requestId = (request.headers['x-request-id'] as string) || (request as any).id;
    if (requestId) {
      response.header('x-request-id', requestId);
    }

    return next.handle().pipe(
      map((res) => {
        let data = res;
        let message = 'Operação realizada com sucesso';
        let meta: PaginationMeta = {
          timestamp: new Date().toISOString(),
        };

        if (res && typeof res === 'object' && 'data' in res) {
          data = res.data;
          if (res.message) message = res.message;
          if (res.meta) meta = { ...meta, ...res.meta };
        }

        return {
          success: true,
          statusCode: response.statusCode || 200,
          message,
          data,
          meta,
        };
      }),
    );
  }
}
