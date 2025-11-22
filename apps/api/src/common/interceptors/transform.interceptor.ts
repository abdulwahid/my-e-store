import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiSuccessResponse, ensureApiResponse } from '../utils/api-response.util';

/**
 * Global interceptor to ensure consistent API response format
 * 
 * Automatically wraps all responses in the standard format:
 * { ok: true, data: T, meta?: {...} }
 * 
 * If a response is already in the standard format, it passes through unchanged
 */
@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, ApiSuccessResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiSuccessResponse<T>> {
    return next.handle().pipe(
      map((data) => ensureApiResponse<T>(data)),
    );
  }
}
