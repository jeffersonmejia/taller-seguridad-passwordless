import { bindAuthentication } from './feats/auth.js';
import { $ } from './shared/api.js';
import { bindContextSimulator } from './feats/context.js';
import { bindSession, restoreSession, showSession } from './feats/session.js';

bindSession();
bindAuthentication(showSession);
bindContextSimulator(() => !$('session-panel').classList.contains('hidden'));

try {
  await restoreSession();
} catch {
  $('server-status').textContent = 'servidor no disponible';
  $('server-status').classList.add('text-rose-300');
}
