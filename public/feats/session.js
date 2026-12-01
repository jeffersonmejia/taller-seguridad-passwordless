import { $, post, getWithHeaders, currentContextHeaders } from '../shared/api.js';
import { updateContext } from './context.js';

export function bindSession() {
  if (!$('logout-btn')) return;
  $('logout-btn').addEventListener('click', async () => {
    try { await post('/api/logout'); } catch {}
    window.location.assign('/');
  });
}

export async function restoreSession() {
  try {
    const me = await getWithHeaders('/api/me', currentContextHeaders());
    if ($('session-user')) $('session-user').textContent = me.username;
    $('resource-session')?.classList.remove('hidden');
    $('resource-panel')?.classList.remove('hidden');
    updateContext(me.context);
    return me;
  } catch (error) {
    if (error.status === 428) {
      if ($('session-user')) $('session-user').textContent = 'Sesión';
      $('resource-session')?.classList.remove('hidden');
      $('resource-panel')?.classList.remove('hidden');
      updateContext(error.data.context);
      if ($('reauth-btn')) $('reauth-btn').classList.remove('hidden');
      return { needsReauthentication: true };
    }
    return null;
  }
}
