export function evaluateContext(req) {
  const ip = req.get('x-lab-client-ip') || req.ip || '127.0.0.1';
  const device = req.get('x-device-state') === 'untrusted' ? 'untrusted' : 'trusted';
  const hour = new Date().getHours();
  const privateIp = /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip) || ip === '::1';
  const inHours = hour >= 7 && hour < 22;
  const risks = [];
  if (!privateIp) risks.push('IP fuera del rango local');
  if (!inHours) risks.push('fuera del horario permitido (07:00–22:00)');
  if (device !== 'trusted') risks.push('dispositivo no confiable');
  const score = risks.reduce((total, risk) => total + (risk === 'dispositivo no confiable' ? 2 : 1), 0);
  return { ip, device, inHours, score, risks, decision: score >= 2 ? 'deny' : 'allow' };
}

export const contextKey = (context) => JSON.stringify({ ip: context.ip, device: context.device, inHours: context.inHours });
