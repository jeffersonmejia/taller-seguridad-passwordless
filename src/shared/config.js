import 'dotenv/config';
import path from 'node:path';

const requiredEnv = ['PORT', 'RP_NAME', 'RP_ID', 'ORIGIN', 'DB_PATH'];
const missingEnv = requiredEnv.filter((key) => !process.env[key]);
if (missingEnv.length) throw new Error(`Faltan variables obligatorias en .env: ${missingEnv.join(', ')}`);

export const config = {
  port: Number(process.env.PORT),
  rpName: process.env.RP_NAME,
  rpID: process.env.RP_ID,
  expectedOrigin: process.env.ORIGIN,
  dbPath: path.resolve(process.env.DB_PATH),
};
if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) throw new Error('PORT debe ser un puerto válido (1–65535).');
if (!/^https?:\/\//.test(config.expectedOrigin)) throw new Error('ORIGIN debe incluir http:// o https://.');

export const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict',
  secure: config.expectedOrigin.startsWith('https://'),
  path: '/',
};
