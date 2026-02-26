import Logger from './logger/Logger';
import fs from 'fs';
import path from 'path';

async function globalSetup() {
  Logger.info('='.repeat(80));
  Logger.info('GLOBAL SETUP - Test Execution Started');
  Logger.info('='.repeat(80));

  // Create necessary directories
  const dirs = ['logs', 'screenshots', 'allure-results', 'test-results'];

  dirs.forEach((dir) => {
    const dirPath = path.join(process.cwd(), dir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
      Logger.info(`Created directory: ${dir}`);
    }
  });

  // Log environment info
  Logger.info(`Environment: ${process.env.ENV || 'dev'}`);
  Logger.info(`Base URL: ${process.env.BASE_URL || 'not set'}`);
  Logger.info(`Headless Mode: ${process.env.HEADLESS || 'false'}`);
  Logger.info(`Node Version: ${process.version}`);
  Logger.info(`Platform: ${process.platform}`);

  Logger.info('Global setup completed successfully');
  Logger.info('='.repeat(80));
}

export default globalSetup;