import { config } from './config.js';

export function originGuard(req, res, next) {
  const origin = req.get('origin');
  if (origin && origin !== config.expectedOrigin) return res.status(403).json({ error: 'Origen no permitido.' });
  next();
}

export function errorHandler(error, _req, res, _next) {
  console.error(error);
  res.status(400).json({ error: error.message?.includes('WebAuthn') ? error.message : 'No se pudo completar la operación WebAuthn. Comprueba el origen y que el autenticador esté disponible.' });
}
