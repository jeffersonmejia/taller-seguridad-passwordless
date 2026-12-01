export const $ = (id) => document.getElementById(id);

export async function api(url, options = {}) {
  const response = await fetch(url, { ...options, credentials: 'same-origin', headers: { 'content-type': 'application/json', ...options.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `Solicitud fallida (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

export const post = (url, body = {}, headers = {}) => api(url, { method: 'POST', body: JSON.stringify(body), headers });
export const getWithHeaders = (url, headers = {}) => api(url, { headers });
export const currentContextHeaders = () => {
  const saved = JSON.parse(localStorage.getItem('clave-cero-context') ?? '{}');
  return {
    'x-device-state': $('device-sim')?.value ?? saved.device ?? 'trusted',
    'x-lab-client-ip': $('ip-sim')?.value ?? saved.ip ?? '127.0.0.1',
  };
};

export function showMessage(element, message, kind = 'info') {
  element.textContent = message;
  element.classList.remove('hidden', 'message-error', 'message-success', 'message-info');
  element.classList.add(`message-${kind}`);
}
export const hideMessage = (element) => element.classList.add('hidden');
