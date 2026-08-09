import { describe, it, expect } from 'vitest';
import { HttpExceptionFilter } from './http-exception.filter';
import { TransformInterceptor } from './transform.interceptor';
import { HttpException, HttpStatus } from '@nestjs/common';
import { of } from 'rxjs';

describe('Interceptors and Filters', () => {
  it('should instantiate HttpExceptionFilter', () => {
    const filter = new HttpExceptionFilter();
    expect(filter).toBeDefined();
  });

  it('should format successful response via TransformInterceptor', async () => {
    const interceptor = new TransformInterceptor();
    const executionContextMock: any = {
      switchToHttp: () => ({
        getResponse: () => ({ statusCode: 200, header: () => {} }),
        getRequest: () => ({ headers: {}, id: 'req-123' }),
      }),
    };

    const callHandlerMock: any = {
      handle: () => of({ test: true }),
    };

    const observable = interceptor.intercept(executionContextMock, callHandlerMock);
    observable.subscribe((result) => {
      expect(result.success).toBe(true);
      expect(result.data).toEqual({ test: true });
    });
  });
});
