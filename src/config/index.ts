/**
 * Configuration management.
 * All environment-specific values are loaded here.
 */

import dotenv from 'dotenv';

dotenv.config();

interface AppConfig {
  // Environment
  NODE_ENV: 'development' | 'test' | 'production';
  LOG_LEVEL: string;

  // UPS OAuth
  UPS_OAUTH_CLIENT_ID: string;
  UPS_OAUTH_CLIENT_SECRET: string;
  UPS_OAUTH_URL: string;

  // UPS API
  UPS_API_BASE_URL: string;
  UPS_API_TIMEOUT: number;

  // Server
  PORT: number;
}

function getConfig(): AppConfig {
  const config: AppConfig = {
    NODE_ENV: (process.env.NODE_ENV as any) || 'development',
    LOG_LEVEL: process.env.LOG_LEVEL || 'info',

    UPS_OAUTH_CLIENT_ID: process.env.UPS_OAUTH_CLIENT_ID || '',
    UPS_OAUTH_CLIENT_SECRET: process.env.UPS_OAUTH_CLIENT_SECRET || '',
    UPS_OAUTH_URL: process.env.UPS_OAUTH_URL || 'https://onlinetools.ups.com/security/v1/oauth/token',

    UPS_API_BASE_URL: process.env.UPS_API_BASE_URL || 'https://onlinetools.ups.com/ship/v1',
    UPS_API_TIMEOUT: parseInt(process.env.UPS_API_TIMEOUT || '30000', 10),

    PORT: parseInt(process.env.PORT || '3000', 10),
  };

  // Validate required fields
  if (!config.UPS_OAUTH_CLIENT_ID || !config.UPS_OAUTH_CLIENT_SECRET) {
    console.warn(
      'Warning: UPS_OAUTH_CLIENT_ID and/or UPS_OAUTH_CLIENT_SECRET not set. '
      + 'OAuth will fail at runtime unless these are configured.'
    );
  }

  return config;
}

export { AppConfig, getConfig };

// Export singleton
export default getConfig();