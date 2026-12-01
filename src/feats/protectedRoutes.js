import { Router } from 'express';
import { users, credentials } from './repository.js';
import { contextKey, evaluateContext } from './policy.js';
import { requireTrustedContext } from './session.js';
import { isoNow } from '../shared/crypto.js';
import { config } from '../shared/config.js';

const router = Router();
const requireCurrentContext = requireTrustedContext(evaluateContext, contextKey);

router.get('/status', (_req, res) => res.json({ ready: true, rpID: config.rpID, userCount: users.count() }));

router.get('/context', (req, res) => res.json({ context: evaluateContext(req) }));

router.get('/me', requireCurrentContext, (req, res) => res.json({
  username: req.user.username,
  context: req.context,
  lastVerifiedAt: new Date(req.session.last_verified_at).toISOString(),
  credentialCount: credentials.countForUser(req.user.id),
}));

router.get('/sensitive', requireCurrentContext, (req, res) => res.json({
  title: 'Expediente 001',
  classification: 'CONFIDENCIAL',
  fields: [
    { label: 'Titular', value: req.user.username },
    { label: 'Estado', value: 'Activo' },
    { label: 'Área', value: 'Operaciones' },
  ],
  context: req.context,
  servedAt: isoNow(),
}));

export default router;
