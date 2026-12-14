import dotenv from 'dotenv';

dotenv.config();

const parsedPort = Number.parseInt(process.env.PORT ?? '5000', 10);

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number.isNaN(parsedPort) || parsedPort <= 0 ? 5000 : parsedPort,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
});
