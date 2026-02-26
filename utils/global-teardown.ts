import Logger from './logger/Logger';

async function globalTeardown() {
  Logger.info('='.repeat(80));
  Logger.info('GLOBAL TEARDOWN - Test Execution Completed');
  Logger.info('='.repeat(80));

  // Add any cleanup logic here if needed
  // For example: closing database connections, cleaning temp files, etc.

  Logger.info('Global teardown completed successfully');
}

export default globalTeardown;