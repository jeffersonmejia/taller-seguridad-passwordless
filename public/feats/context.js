import { $ } from '../shared/api.js';

export function updateContext(context) {
  if (!context) return;
  $('ip-state').textContent = context.ip;
  $('ip-state').className = `state-pill ${context.ip.startsWith('127.') || context.ip === '::1' ? 'state-good' : 'state-warn'}`;
  $('device-state').textContent = context.device === 'trusted' ? 'confiable' : 'no confiable';
  $('device-state').className = `state-pill ${context.device === 'trusted' ? 'state-good' : 'state-bad'}`;
  $('device-copy').textContent = 'Señal de postura simulada';
  $('time-state').textContent = context.inHours ? 'en ventana' : 'fuera de ventana';
  $('time-state').className = `state-pill ${context.inHours ? 'state-good' : 'state-warn'}`;
  $('risk-label').textContent = `${context.decision === 'deny' ? 'alto · denegado' : context.score ? 'elevado' : 'bajo'} · ${context.score}/4`;
  $('risk-fill').style.width = `${Math.min(100, context.score * 25)}%`;
  $('risk-fill').classList.toggle('risk-high', context.score >= 2);
}

export function bindContextSimulator(isAuthenticated) {
  for (const id of ['device-sim', 'ip-sim']) {
    $(id).addEventListener('change', () => {
      if (isAuthenticated()) $('sensitive-btn').classList.add('context-changed');
    });
  }
}
