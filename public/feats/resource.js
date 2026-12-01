import { $, post, getWithHeaders, currentContextHeaders, showMessage, hideMessage } from '../shared/api.js';
import { updateContext } from './context.js';

function handlePolicyError(error) {
  updateContext(error.data?.context);
  if (error.status === 428 && error.data?.reauthenticate) {
    $('reauth-btn').classList.remove('hidden');
    showMessage($('resource-message'), error.message, 'info');
  } else showMessage($('resource-message'), error.message, 'error');
}

export async function requestResource() {
  $('sensitive-btn').disabled = true;
  hideMessage($('resource-message'));
  try {
    const data = await getWithHeaders('/api/sensitive', currentContextHeaders());
    const container = $('resource-data');
    const table = document.createElement('table');
    table.className = 'data-table';
    const caption = document.createElement('caption');
    caption.textContent = data.title;
    table.append(caption);
    const head = document.createElement('thead');
    head.innerHTML = '<tr><th scope="col">Campo</th><th scope="col">Dato</th></tr>';
    table.append(head);
    const body = document.createElement('tbody');
    const fields = [
      ...data.fields,
      { label: 'Clasificación', value: data.classification },
      { label: 'Entregado', value: new Date(data.servedAt).toLocaleString() },
    ];
    for (const field of fields) {
      const row = document.createElement('tr');
      const label = document.createElement('th');
      label.scope = 'row';
      label.textContent = field.label;
      const value = document.createElement('td');
      value.textContent = field.value;
      row.append(label, value);
      body.append(row);
    }
    table.append(body);
    container.replaceChildren(table);
    container.classList.remove('hidden');
    $('reauth-btn').classList.add('hidden');
    updateContext(data.context);
  } catch (error) { handlePolicyError(error); }
  finally { $('sensitive-btn').disabled = false; }
}

export function bindResources() {
  $('sensitive-btn').addEventListener('click', requestResource);

  $('reauth-btn').addEventListener('click', async () => {
    $('reauth-btn').disabled = true;
    try {
      const options = await post('/api/reauth/options', {}, currentContextHeaders());
      const credential = await window.SimpleWebAuthnBrowser.startAuthentication({ optionsJSON: options });
      const result = await post('/api/reauth/verify', { credential }, currentContextHeaders());
      updateContext(result.context);
      $('reauth-btn').classList.add('hidden');
      $('resource-data').classList.add('hidden');
      await requestResource();
    } catch (error) { handlePolicyError(error); }
    finally { $('reauth-btn').disabled = false; }
  });
}
