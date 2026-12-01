import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { config } from '../shared/config.js';
import authRoutes from './authRoutes.js';
import protectedRoutes from './protectedRoutes.js';
import { originGuard, errorHandler } from '../shared/http.js';

const dirname = path.dirname(fileURLToPath(import.meta.url));
export const app = express();

app.use(helmet({ contentSecurityPolicy: { directives: {
  defaultSrc: ["'self'"],
  scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", 'https://cdn.tailwindcss.com'],
  styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
  fontSrc: ["'self'", 'https://fonts.gstatic.com'],
  connectSrc: ["'self'"],
  imgSrc: ["'self'", 'data:'],
} } }));
app.use(cookieParser());
app.use(express.json({ limit: '32kb' }));
app.use(express.static(path.join(dirname, '..', '..', 'public'), { index: 'index.html' }));
app.use('/api', originGuard);
app.use('/api', protectedRoutes);
app.use('/api', authRoutes);
app.use(errorHandler);

export const serverConfig = config;
