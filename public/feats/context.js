import { $, getWithHeaders, currentContextHeaders, showMessage } from '../shared/api.js';

export function updateContext(context) {
  if (!context || !$('ip-state')) return;
  $('ip-state').textContent = context.ip;
  $('ip-state').className = `state-pill ${context.ip.startsWith('127.') || context.ip === '::1' ? 'state-good' : 'state-warn'}`;
  $('device-state').textContent = context.device === 'trusted' ? 'confiable' : 'no confiable';
  $('device-state').className = `state-pill ${context.device === 'trusted' ? 'state-good' : 'state-bad'}`;
  $('time-state').textContent = context.inHours ? 'en ventana' : 'fuera de ventana';
  $('time-state').className = `state-pill ${context.inHours ? 'state-good' : 'state-warn'}`;
  $('risk-label').textContent = `${context.decision === 'deny' ? 'alto · denegado' : context.score ? 'elevado' : 'bajo'} · ${context.score}/4`;
  $('risk-fill').style.width = `${Math.min(100, context.score * 25)}%`;
  $('risk-fill').classList.toggle('risk-high', context.score >= 2);
  const risks = $('context-risks');
  if (risks) {
    risks.replaceChildren();
    const items = context.risks.length ? context.risks : ['Sin factores de riesgo'];
    for (const reason of items) {
      const item = document.createElement('li');
      item.textContent = reason;
      risks.append(item);
    }
  }
}

export async function bindContextSimulator() {
  const saved = JSON.parse(localStorage.getItem('clave-cero-context') ?? '{}');
  if (saved.device) $('device-sim').value = saved.device;
  if (saved.ip) $('ip-sim').value = saved.ip;

  const refresh = async () => {
    try {
      const { context } = await getWithHeaders('/api/context', currentContextHeaders());
      updateContext(context);
      try {
        await getWithHeaders('/api/me', currentContextHeaders());
        $('context-message').classList.add('hidden');
      } catch (error) {
        const message = error.status === 428
          ? 'El contexto cambió. Verifica de nuevo tu passkey para acceder al recurso.'
          : error.status === 403
            ? 'El acceso está denegado por la política.'
            : '';
        if (message) showMessage($('context-message'), message, 'error');
        else $('context-message').classList.add('hidden');
      }
    } catch (error) {
      updateContext(error.data?.context);
      showMessage($('context-message'), error.message, 'error');
    }
  };

  for (const id of ['device-sim', 'ip-sim']) {
    $(id).addEventListener('change', () => {
      localStorage.setItem('clave-cero-context', JSON.stringify({
        device: $('device-sim').value,
        ip: $('ip-sim').value,
      }));
      refresh();
    });
  }
  await refresh();
}
