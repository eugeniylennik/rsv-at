import { FullConfig } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

/**
 * Global setup that runs before all tests
 * Used for environment setup, global auth, etc.
 */
async function globalSetup(config: FullConfig): Promise<void> {
  // Load environment variables
  dotenv.config({ path: path.resolve(__dirname, '../.env') });

  console.log('Global setup completed');
}

export default globalSetup;
