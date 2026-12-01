import { Router } from 'express';
import { config, cookieOptions } from '../shared/config.js';
import { credentials, ceremonies, users, sessions } from './repository.js';
import { evaluateContext, contextKey } from './policy.js';
import { requireSession, requireTrustedContext, sessionToken, hashToken, now } from './session.js';
import { authenticationOptions, registrationOptions, verifyAuthentication, verifyRegistration } from './webauthn.js';
import { CEREMONY_TTL_MS, SESSION_TTL_MS } from '../shared/constants.js';
import { isoNow, randomToken } from '../shared/crypto.js';
import { normalizeUsername, validUsername } from '../shared/validation.js';

const router = Router();

function saveCeremony(req, res, username, challenge, kind) {
  const sid = req.cookies?.zt_ceremony || randomToken();
  res.cookie('zt_ceremony', sid, { ...cookieOptions, maxAge: CEREMONY_TTL_MS });
  ceremonies.save(sid, username, challenge, kind, now() + CEREMONY_TTL_MS, now());
}

function takeCeremony(req, username, kind) {
  return req.cookies?.zt_ceremony && ceremonies.take(req.cookies.zt_ceremony, username, kind, now());
}

router.post('/register/options', async (req, res) => {
  const username = normalizeUsername(req.body.username);
  if (!validUsername(username)) return res.status(400).json({ error: 'Usa 3–32 caracteres: letras, números, punto, guion o guion bajo.' });
  let user = users.byUsername(username);
  if (!user) {
    user = { id: randomToken(24), username };
    users.create(user.id, username, isoNow());
  }
  const options = await registrationOptions(username, user.id, credentials.forUser(user.id));
  saveCeremony(req, res, username, options.challenge, 'register');
  res.json(options);
});

router.post('/register/verify', async (req, res) => {
  const username = normalizeUsername(req.body.username);
  const ceremony = takeCeremony(req, username, 'register');
  if (!ceremony) return res.status(400).json({ error: 'Desafío vencido o inexistente. Vuelve a iniciar el registro.' });
  const result = await verifyRegistration(req.body.credential, ceremony.challenge);
  if (!result.verified || !result.registrationInfo) return res.status(400).json({ error: 'El autenticador no pudo verificarse.' });
  const info = result.registrationInfo;
  const user = users.byUsername(username);
  credentials.save({
    id: info.credential.id,
    userId: user.id,
    publicKey: Buffer.from(info.credential.publicKey).toString('base64'),
    counter: info.credential.counter,
    transports: JSON.stringify(info.credential.transports || []),
    deviceType: info.credentialDeviceType,
    backedUp: info.credentialBackedUp ? 1 : 0,
    createdAt: isoNow(),
  });
  res.clearCookie('zt_ceremony', cookieOptions);
  res.json({ verified: true, username, message: 'Passkey registrada. Ya puedes iniciar sesión.' });
});

router.post('/login/options', async (req, res) => {
  const username = normalizeUsername(req.body.username);
  if (!validUsername(username)) return res.status(400).json({ error: 'Escribe el usuario de tu passkey.' });
  const user = users.byUsername(username);
  if (!user) return res.status(404).json({ error: 'No existe esa cuenta. Regístrala primero.' });
  const userCredentials = credentials.forUser(user.id);
  if (!userCredentials.length) return res.status(404).json({ error: 'Esta cuenta aún no tiene una passkey.' });
  const options = await authenticationOptions(config.rpID, userCredentials);
  saveCeremony(req, res, username, options.challenge, 'login');
  res.json(options);
});

router.post('/login/verify', async (req, res) => {
  const username = normalizeUsername(req.body.username);
  const ceremony = takeCeremony(req, username, 'login');
  if (!ceremony) return res.status(400).json({ error: 'Desafío vencido o inexistente. Vuelve a iniciar sesión.' });
  const user = users.byUsername(username);
  const credential = user && credentials.forUserById(req.body.credential?.id, user.id);
  if (!credential) return res.status(400).json({ error: 'La passkey no pertenece a esta cuenta.' });
  const verification = await verifyAuthentication(req.body.credential, ceremony.challenge, credential);
  if (!verification.verified) return res.status(401).json({ error: 'Firma inválida.' });
  credentials.updateCounter(credential.id, verification.authenticationInfo.newCounter);
  const context = evaluateContext(req);
  if (context.decision === 'deny') return res.status(403).json({ error: 'Política Zero Trust denegó el inicio de sesión por riesgo alto.', context });
  const token = sessionToken();
  const stamp = now();
  sessions.create({ tokenHash: hashToken(token), userId: user.id, createdAt: stamp, lastVerifiedAt: stamp, context: contextKey(context), expiresAt: stamp + SESSION_TTL_MS });
  res.cookie('zt_session', token, { ...cookieOptions, maxAge: SESSION_TTL_MS });
  res.clearCookie('zt_ceremony', cookieOptions);
  res.json({ verified: true, username, context, message: 'Sesión verificada con WebAuthn.' });
});

router.post('/reauth/options', requireSession, async (req, res) => {
  const userCredentials = credentials.forUser(req.user.id);
  const options = await authenticationOptions(config.rpID, userCredentials);
  saveCeremony(req, res, req.user.username, options.challenge, 'reauth');
  res.json(options);
});

router.post('/reauth/verify', requireSession, async (req, res) => {
  const ceremony = takeCeremony(req, req.user.username, 'reauth');
  if (!ceremony) return res.status(400).json({ error: 'Desafío vencido. Vuelve a verificar.' });
  const credential = credentials.forUserById(req.body.credential?.id, req.user.id);
  if (!credential) return res.status(400).json({ error: 'Passkey no válida para esta cuenta.' });
  const verification = await verifyAuthentication(req.body.credential, ceremony.challenge, credential);
  if (!verification.verified) return res.status(401).json({ error: 'Firma inválida.' });
  const context = evaluateContext(req);
  if (context.decision === 'deny') return res.status(403).json({ error: 'El contexto sigue incumpliendo la política de acceso.', context });
  const stamp = now();
  credentials.updateCounter(credential.id, verification.authenticationInfo.newCounter);
  sessions.updateContext(req.sessionHash, contextKey(context), stamp);
  res.clearCookie('zt_ceremony', cookieOptions);
  res.json({ verified: true, context, lastVerifiedAt: new Date(stamp).toISOString(), message: 'Reautenticación correcta. Contexto actualizado.' });
});

router.post('/logout', (req, res) => {
  const rawToken = req.cookies?.zt_session;
  if (rawToken) sessions.remove(hashToken(rawToken));
  res.clearCookie('zt_session', cookieOptions);
  res.json({ ok: true });
});

export default router;
