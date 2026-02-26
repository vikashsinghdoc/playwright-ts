import { allure } from 'allure-playwright';
import Logger from './Logger';

/**
 * Wrapper to log messages to both Winston and Allure reports
 */
class AllureLogger {
  /**
   * Log info message
   */
  static info(message: string): void {
    Logger.info(message);
    allure.attachment('Info Log', message, 'text/plain');
  }

  /**
   * Log error message
   */
  static error(message: string, error?: Error): void {
    Logger.error(message, error);
    const errorMessage = error ? `${message}\n${error.stack}` : message;
    allure.attachment('Error Log', errorMessage, 'text/plain');
  }

  /**
   * Log warning message
   */
  static warn(message: string): void {
    Logger.warn(message);
    allure.attachment('Warning', message, 'text/plain');
  }

  /**
   * Log debug message
   */
  static debug(message: string): void {
    Logger.debug(message);
    allure.attachment('Debug Log', message, 'text/plain');
  }

  /**
   * Create a test step with logging
   */
  static async step<T>(stepName: string, action: () => Promise<T>): Promise<T> {
    Logger.info(`Step: ${stepName}`);
    let result: T;
    await allure.step(stepName, async () => {
      result = await action();
    });
    return result!;
  }

  /**
   * Attach JSON data to report
   */
  static attachJSON(name: string, data: any): void {
    allure.attachment(name, JSON.stringify(data, null, 2), 'application/json');
  }

  /**
   * Attach text data to report
   */
  static attachText(name: string, text: string): void {
    allure.attachment(name, text, 'text/plain');
  }
}

export default AllureLogger;