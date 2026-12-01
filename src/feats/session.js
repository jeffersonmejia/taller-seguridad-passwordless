import { users, sessions } from './repository.js';
import { hashToken, now, randomToken } from '../shared/crypto.js';

export { hashToken, now };
export const sessionToken = randomToken;

function attachSession(req, res, next) {
  const rawToken = req.cookies?.zt_session;
  if (!rawToken) return res.status(401).json({ error: 'Inicia sesión con tu passkey.' });
  const hash = hashToken(rawToken);
  const session = sessions.byTokenHash(hash, now());
  if (!session) return res.status(401).json({ error: 'La sesión expiró. Inicia sesión otra vez.' });
  const user = users.byId(session.user_id);
  if (!user) return res.status(401).json({ error: 'Cuenta no disponible.' });
  req.user = user;
  req.session = session;
  req.sessionHash = hash;
  next();
}

export const requireSession = attachSession;

export function requireTrustedContext(evaluateContext, contextKey) {
  return (req, res, next) => attachSession(req, res, () => {
    const context = evaluateContext(req);
    if (context.decision === 'deny') return res.status(403).json({ error: 'Política Zero Trust denegó la solicitud por riesgo alto.', context });
    if (contextKey(context) !== req.session.context) {
      return res.status(428).json({ error: 'El contexto cambió. Vuelve a verificar con tu passkey para acceder a datos sensibles.', reauthenticate: true, context });
    }
    req.context = context;
    next();
  });
}
