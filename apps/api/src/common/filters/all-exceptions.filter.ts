import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { QueryFailedError, EntityNotFoundError } from 'typeorm';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const requestId = request['requestId'] || 'N/A';

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let error = 'INTERNAL_SERVER_ERROR';
    let details: any = undefined;

    // Handle different types of exceptions
    if (exception instanceof HttpException) {
      // NestJS HTTP exceptions
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      
      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        message = (exceptionResponse as any).message || message;
        error = (exceptionResponse as any).error || error;
        details = (exceptionResponse as any).details;
      }
    } else if (exception instanceof QueryFailedError) {
      // TypeORM database errors
      status = HttpStatus.BAD_REQUEST;
      error = 'DATABASE_ERROR';
      message = 'Database query failed';
      
      // Don't expose internal database errors in production
      if (process.env.NODE_ENV === 'development') {
        details = {
          query: (exception as any).query,
          parameters: (exception as any).parameters,
          driverError: exception.message,
        };
      }
    } else if (exception instanceof EntityNotFoundError) {
      // TypeORM entity not found
      status = HttpStatus.NOT_FOUND;
      error = 'NOT_FOUND';
      message = 'Requested resource not found';
    } else if (exception instanceof Error) {
      // Standard JavaScript errors
      message = exception.message || message;
      details = process.env.NODE_ENV === 'development' ? {
        stack: exception.stack,
      } : undefined;
    }

    // Log the error with context
    const user = request['user'];
    const errorLog = {
      requestId,
      method: request.method,
      url: request.url,
      ip: request.ip,
      userAgent: request.get('user-agent'),
      userId: user && typeof user === 'object' && 'id' in user ? (user as any).id : undefined,
      status,
      error,
      message,
      details,
      timestamp: new Date().toISOString(),
    };

    if (status >= 500) {
      this.logger.error(`${error}: ${message}`, errorLog);
    } else if (status >= 400) {
      this.logger.warn(`${error}: ${message}`, errorLog);
    }

    // Send error response
    response.status(status).json({
      ok: false,
      error: {
        code: error,
        message,
        details,
      },
      meta: {
        requestId,
        timestamp: new Date().toISOString(),
        path: request.url,
      },
    });
  }
}

