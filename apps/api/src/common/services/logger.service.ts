import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';
import { Logger } from 'winston';
import { Inject } from '@nestjs/common';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';

@Injectable()
export class LoggerService implements NestLoggerService {
  private context?: string;

  constructor(
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger
  ) {}

  setContext(context: string) {
    this.context = context;
  }

  log(message: string, context?: string, metadata?: any) {
    this.logger.info(message, {
      context: context || this.context,
      ...metadata,
    });
  }

  error(message: string, trace?: string, context?: string, metadata?: any) {
    this.logger.error(message, {
      context: context || this.context,
      trace,
      ...metadata,
    });
  }

  warn(message: string, context?: string, metadata?: any) {
    this.logger.warn(message, {
      context: context || this.context,
      ...metadata,
    });
  }

  debug(message: string, context?: string, metadata?: any) {
    this.logger.debug(message, {
      context: context || this.context,
      ...metadata,
    });
  }

  verbose(message: string, context?: string, metadata?: any) {
    this.logger.verbose(message, {
      context: context || this.context,
      ...metadata,
    });
  }

  // Additional helper methods
  logRequest(method: string, url: string, statusCode: number, responseTime: number, metadata?: any) {
    this.logger.info(`${method} ${url} ${statusCode}`, {
      context: 'HTTP',
      method,
      url,
      statusCode,
      responseTime,
      ...metadata,
    });
  }

  logDatabaseQuery(query: string, parameters: any[], duration: number) {
    this.logger.debug('Database query executed', {
      context: 'Database',
      query,
      parameters,
      duration,
    });
  }

  logUserAction(userId: string, action: string, metadata?: any) {
    this.logger.info(`User action: ${action}`, {
      context: 'UserActivity',
      userId,
      action,
      ...metadata,
    });
  }

  logSecurityEvent(event: string, severity: 'low' | 'medium' | 'high' | 'critical', metadata?: any) {
    const logMethod = severity === 'critical' || severity === 'high' ? 'error' : 'warn';
    this.logger[logMethod](`Security event: ${event}`, {
      context: 'Security',
      event,
      severity,
      ...metadata,
    });
  }
}

