import * as winston from 'winston';
import { utilities as nestWinstonModuleUtilities } from 'nest-winston';

const { combine, timestamp, errors, json, printf } = winston.format;

// Custom format for console output
const consoleFormat = printf(({ level, message, timestamp, context, requestId, ...metadata }) => {
  let msg = `${timestamp} [${level}] ${context ? `[${context}]` : ''} ${requestId ? `[${requestId}]` : ''} ${message}`;
  
  if (Object.keys(metadata).length > 0) {
    msg += ` ${JSON.stringify(metadata)}`;
  }
  
  return msg;
});

export const createLoggerConfig = (env: string) => {
  const isProduction = env === 'production';
  const isDevelopment = env === 'development';

  return {
    transports: [
      // Console transport
      new winston.transports.Console({
        level: isDevelopment ? 'debug' : 'info',
        format: combine(
          timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
          errors({ stack: true }),
          isDevelopment
            ? nestWinstonModuleUtilities.format.nestLike('MyStore', {
                colors: true,
                prettyPrint: true,
              })
            : combine(
                json(),
                consoleFormat
              )
        ),
      }),

      // File transport for errors
      new winston.transports.File({
        filename: 'logs/error.log',
        level: 'error',
        format: combine(
          timestamp(),
          errors({ stack: true }),
          json()
        ),
        maxsize: 5242880, // 5MB
        maxFiles: 5,
      }),

      // File transport for all logs
      new winston.transports.File({
        filename: 'logs/combined.log',
        format: combine(
          timestamp(),
          json()
        ),
        maxsize: 5242880, // 5MB
        maxFiles: 5,
      }),
    ],
    
    // Exception handlers
    exceptionHandlers: [
      new winston.transports.File({
        filename: 'logs/exceptions.log',
        format: combine(
          timestamp(),
          errors({ stack: true }),
          json()
        ),
      }),
    ],

    // Rejection handlers for unhandled promise rejections
    rejectionHandlers: [
      new winston.transports.File({
        filename: 'logs/rejections.log',
        format: combine(
          timestamp(),
          errors({ stack: true }),
          json()
        ),
      }),
    ],
  };
};

