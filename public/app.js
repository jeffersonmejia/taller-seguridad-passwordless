import { bindAuthentication } from './feats/auth.js';
import { bindContextSimulator } from './feats/context.js';
import { bindSession, restoreSession } from './feats/session.js';
import { bindResources, requestResource } from './feats/resource.js';

const page = document.body.dataset.page;

if (page === 'passkey') {
  bindAuthentication(() => window.location.assign('/recurso.html'));
}

if (page === 'contexto') {
  await bindContextSimulator();
}

if (page === 'recurso') {
  bindSession();
  bindResources();
  const session = await restoreSession();
  if (!session) document.getElementById('resource-login-required').classList.remove('hidden');
  else if (!session.needsReauthentication) await requestResource();
}
