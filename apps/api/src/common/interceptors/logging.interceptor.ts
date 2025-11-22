import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { LoggerService } from '../services/logger.service';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly logger: LoggerService) {
    this.logger.setContext('HTTP');
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, ip, body } = request;
    const userAgent = request.get('user-agent') || '';
    const requestId = request['requestId'];
    const userId = request.user?.id;
    
    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        next: (data) => {
          const response = context.switchToHttp().getResponse();
          const { statusCode } = response;
          const responseTime = Date.now() - startTime;

          // Log successful request
          this.logger.logRequest(method, url, statusCode, responseTime, {
            requestId,
            userId,
            ip,
            userAgent,
          });
        },
        error: (error) => {
          const responseTime = Date.now() - startTime;
          
          // Error logging is handled by AllExceptionsFilter
          // Just log the timing here
          this.logger.warn(`Request failed: ${method} ${url}`, 'HTTP', {
            requestId,
            userId,
            ip,
            responseTime,
            error: error.message,
          });
        },
      })
    );
  }
}

