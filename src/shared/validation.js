import { USERNAME_PATTERN } from './constants.js';

export const normalizeUsername = (value) => String(value || '').trim().toLowerCase();
export const validUsername = (value) => USERNAME_PATTERN.test(value);
