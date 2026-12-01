import { startAuthentication, startRegistration } from '/vendor/webauthn-browser.js';
import { $, post, showMessage, hideMessage } from '../shared/api.js';
import { updateContext } from './context.js';

function supported() {
  if (window.PublicKeyCredential && navigator.credentials) return true;
  throw new Error('Este navegador no ofrece WebAuthn. Prueba con una versión actual en localhost.');
}

export function bindAuthentication(onLogin) {
  const usernameInput = $('username');
  const message = $('auth-message');

  $('register-btn').addEventListener('click', async () => {
    const username = usernameInput.value.trim().toLowerCase();
    if (!username) { usernameInput.focus(); showMessage(message, 'Escribe primero el identificador que tendrá tu passkey.', 'error'); return; }
    $('register-btn').disabled = true;
    try {
      supported();
      const options = await post('/api/register/options', { username });
      const credential = await startRegistration({ optionsJSON: options });
      const result = await post('/api/register/verify', { username, credential });
      showMessage(message, result.message, 'success');
    } catch (error) { showMessage(message, error.message, 'error'); }
    finally { $('register-btn').disabled = false; }
  });

  $('auth-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const username = usernameInput.value.trim().toLowerCase();
    $('login-btn').disabled = true;
    try {
      supported();
      const options = await post('/api/login/options', { username });
      const credential = await startAuthentication({ optionsJSON: options });
      const result = await post('/api/login/verify', { username, credential }, {
        'x-device-state': $('device-sim').value,
        'x-lab-client-ip': $('ip-sim').value,
      });
      hideMessage(message);
      onLogin(username, result.context);
    } catch (error) {
      updateContext(error.data?.context);
      showMessage(message, error.message, 'error');
    } finally { $('login-btn').disabled = false; }
  });
}
