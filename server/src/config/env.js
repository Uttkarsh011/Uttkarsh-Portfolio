import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const parsedPort = Number.parseInt(process.env.PORT ?? '5000', 10);

function parseAllowedOrigins(rawOrigin) {
  const value = rawOrigin || 'http://localhost:5173';
  const origins = value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (origins.includes('*')) {
    throw new Error('CLIENT_ORIGIN must list explicit origins and cannot contain "*".');
  }

  return Object.freeze(origins);
}

function requireEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const supabaseUrl = requireEnv('SUPABASE_URL');
if (!/^https?:\/\//i.test(supabaseUrl)) {
  throw new Error('Environment variable SUPABASE_URL must be a valid HTTP/HTTPS URL.');
}

const supabasePublishableKey = requireEnv('SUPABASE_PUBLISHABLE_KEY');

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number.isNaN(parsedPort) || parsedPort <= 0 ? 5000 : parsedPort,
  clientOrigins: parseAllowedOrigins(process.env.CLIENT_ORIGIN),
  supabaseUrl,
  supabasePublishableKey,
  githubUsername: process.env.GITHUB_USERNAME?.trim() || '',
});
