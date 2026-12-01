import { Router } from 'express';
import { users, credentials } from './repository.js';
import { contextKey, evaluateContext } from './policy.js';
import { requireTrustedContext } from './session.js';
import { isoNow } from '../shared/crypto.js';
import { config } from '../shared/config.js';

const router = Router();
const requireCurrentContext = requireTrustedContext(evaluateContext, contextKey);

router.get('/status', (_req, res) => res.json({ ready: true, rpID: config.rpID, userCount: users.count() }));

router.get('/me', requireCurrentContext, (req, res) => res.json({
  username: req.user.username,
  context: req.context,
  lastVerifiedAt: new Date(req.session.last_verified_at).toISOString(),
  credentialCount: credentials.countForUser(req.user.id),
}));

router.get('/sensitive', requireCurrentContext, (req, res) => res.json({
  title: 'Expediente protegido',
  content: 'Este recurso solo se entrega después de verificar la identidad y evaluar el contexto de la solicitud.',
  classification: 'SENSIBLE',
  context: req.context,
  servedAt: isoNow(),
}));

export default router;
