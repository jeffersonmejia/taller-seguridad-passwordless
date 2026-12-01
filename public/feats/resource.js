import { $, post, getWithHeaders, currentContextHeaders, showMessage, hideMessage } from '../shared/api.js';
import { updateContext } from './context.js';

function handlePolicyError(error) {
  updateContext(error.data?.context);
  if (error.status === 428 && error.data?.reauthenticate) {
    $('reauth-btn').classList.remove('hidden');
    showMessage($('resource-message'), error.message, 'info');
  } else showMessage($('resource-message'), error.message, 'error');
}

export function bindResources() {
  $('sensitive-btn').addEventListener('click', async () => {
    $('sensitive-btn').disabled = true;
    hideMessage($('resource-message'));
    try {
      const data = await getWithHeaders('/api/sensitive', currentContextHeaders());
      $('resource-data').textContent = `${data.classification}\n${data.content}\n\nEntregado: ${new Date(data.servedAt).toLocaleString()}`;
      $('resource-data').classList.remove('hidden');
      $('reauth-btn').classList.add('hidden');
      updateContext(data.context);
    } catch (error) { handlePolicyError(error); }
    finally { $('sensitive-btn').disabled = false; }
  });

  $('reauth-btn').addEventListener('click', async () => {
    $('reauth-btn').disabled = true;
    try {
      const options = await post('/api/reauth/options', {}, currentContextHeaders());
      const credential = await window.SimpleWebAuthnBrowser.startAuthentication({ optionsJSON: options });
      const result = await post('/api/reauth/verify', { credential }, currentContextHeaders());
      updateContext(result.context);
      $('reauth-btn').classList.add('hidden');
      $('resource-data').classList.add('hidden');
      showMessage($('resource-message'), `${result.message} Ahora solicita el recurso de nuevo.`, 'success');
    } catch (error) { handlePolicyError(error); }
    finally { $('reauth-btn').disabled = false; }
  });
}
