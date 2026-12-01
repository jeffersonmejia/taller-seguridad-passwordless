import { $, api, post, getWithHeaders, currentContextHeaders, hideMessage, showMessage } from '../shared/api.js';
import { updateContext } from './context.js';
import { bindResources } from './resource.js';

let authenticated = false;

export function showSession(username, context) {
  authenticated = true;
  $('session-user').textContent = username;
  $('session-panel').classList.remove('hidden');
  $('session-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  updateContext(context);
}

export function bindSession() {
  bindResources(() => authenticated);
  $('logout-btn').addEventListener('click', async () => {
    try { await post('/api/logout'); } catch {}
    authenticated = false;
    $('session-panel').classList.add('hidden');
    $('resource-data').classList.add('hidden');
    $('reauth-btn').classList.add('hidden');
    hideMessage($('resource-message'));
    showMessage($('auth-message'), 'Sesión cerrada.', 'info');
  });
}

export async function restoreSession() {
  const status = await api('/api/status');
  $('server-status').textContent = `SERVIDOR ACTIVO · ${status.rpID}`;
  $('server-status').classList.add('text-mint');
  try {
    const me = await getWithHeaders('/api/me', currentContextHeaders());
    showSession(me.username, me.context);
  } catch (error) {
    if (error.status === 428) {
      authenticated = true;
      $('session-panel').classList.remove('hidden');
      $('session-user').textContent = 'sesión existente';
      updateContext(error.data.context);
      $('reauth-btn').classList.remove('hidden');
    }
  }
}
