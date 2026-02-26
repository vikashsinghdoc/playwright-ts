import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import path from 'path';
import fs from 'fs';

class Logger {
  private static instance: winston.Logger;

  private constructor() {}

  public static getInstance(): winston.Logger {
    if (!Logger.instance) {
      const logsDir = path.join(process.cwd(), 'logs');

      // Ensure logs directory exists
      if (!fs.existsSync(logsDir)) {
        fs.mkdirSync(logsDir, { recursive: true });
      }

      // Custom format
      const customFormat = winston.format.combine(
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        winston.format.errors({ stack: true }),
        winston.format.splat(),
        winston.format.printf(({ level, message, timestamp, stack }) => {
          if (stack) {
            return `${timestamp} [${level.toUpperCase()}]: ${message}\n${stack}`;
          }
          return `${timestamp} [${level.toUpperCase()}]: ${message}`;
        })
      );

      // File transport with daily rotation
      const fileRotateTransport = new DailyRotateFile({
        filename: path.join(logsDir, 'test-%DATE%.log'),
        datePattern: 'YYYY-MM-DD',
        maxFiles: '14d',
        maxSize: '20m',
        level: process.env.LOG_LEVEL || 'info',
        format: customFormat,
      });

      // Console transport with colors
      const consoleTransport = new winston.transports.Console({
        format: winston.format.combine(winston.format.colorize(), customFormat),
      });

      // Error file transport
      const errorFileTransport = new winston.transports.File({
        filename: path.join(logsDir, 'error.log'),
        level: 'error',
        format: customFormat,
      });

      Logger.instance = winston.createLogger({
        level: process.env.LOG_LEVEL || 'info',
        transports: [fileRotateTransport, consoleTransport, errorFileTransport],
        exceptionHandlers: [
          new winston.transports.File({
            filename: path.join(logsDir, 'exceptions.log'),
          }),
        ],
        rejectionHandlers: [
          new winston.transports.File({
            filename: path.join(logsDir, 'rejections.log'),
          }),
        ],
      });
    }

    return Logger.instance;
  }

  public static info(message: string): void {
    this.getInstance().info(message);
  }

  public static error(message: string, error?: Error): void {
    if (error) {
      this.getInstance().error(message, { error: error.message, stack: error.stack });
    } else {
      this.getInstance().error(message);
    }
  }

  public static warn(message: string): void {
    this.getInstance().warn(message);
  }

  public static debug(message: string): void {
    this.getInstance().debug(message);
  }
}

export default Logger;