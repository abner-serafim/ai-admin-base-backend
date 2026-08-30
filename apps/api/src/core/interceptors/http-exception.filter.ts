import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { FastifyReply, FastifyRequest } from 'fastify';
import { ApiErrorResponse } from '@shared/contracts';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<FastifyReply>();
    const request = ctx.getRequest<FastifyRequest>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorTitle = 'Internal Server Error';
    let message = 'An unexpected internal error occurred';
    let details: Array<{ field: string; issue: string }> | undefined = undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === 'string') {
        message = res;
      } else if (typeof res === 'object' && res !== null) {
        const objRes = res as Record<string, any>;
        errorTitle = objRes.error || exception.name || 'Http Exception';
        message = objRes.message || exception.message;

        if (Array.isArray(objRes.message)) {
          details = objRes.message.map((msg) => {
            if (typeof msg === 'string') {
              const parts = msg.split(' ');
              return { field: parts[0], issue: msg };
            }
            return msg;
          });
          message = 'Dados de entrada inválidos';
        } else if (objRes.details) {
          details = objRes.details;
        }
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    const requestId = (request.headers['x-request-id'] as string) || (request as any).id;
    if (requestId) {
      response.header('x-request-id', requestId);
    }

    const errorResponse: ApiErrorResponse = {
      success: false,
      statusCode: status,
      error: errorTitle,
      message,
      details,
      path: request.raw.url || request.url,
      timestamp: new Date().toISOString(),
    };

    response.status(status).send(errorResponse);
  }
}
