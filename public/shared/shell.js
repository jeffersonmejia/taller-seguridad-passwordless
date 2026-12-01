const icons = {
  home: '<svg class="side-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m4 10 8-6 8 6v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1v-9Z"/></svg>',
  key: '<svg class="side-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="m11 12 7-7 3 3-2 2-2-2-2 2 2 2-3 3"/></svg>',
  context: '<svg class="side-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.5 12h17M12 3c2.2 2.4 3.3 5.4 3.3 9s-1.1 6.6-3.3 9c-2.2-2.4-3.3-5.4-3.3-9S9.8 5.4 12 3Z"/></svg>',
  resource: '<svg class="side-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M10 17h4"/></svg>',
  protocol: '<svg class="side-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><path d="M7 6h10M6 8l5 8m7-8-5 8"/></svg>',
};

const links = [
  ['/', 'Inicio', icons.home],
  ['/passkey.html', 'Passkey', icons.key],
  ['/contexto.html', 'Contexto', icons.context],
  ['/recurso.html', 'Recurso', icons.resource],
  ['/protocolo.html', 'Protocolo', icons.protocol],
];
const currentPath = location.pathname === '/index.html' ? '/' : location.pathname;
const brand = '<header class="topbar"><a class="brand" href="/" aria-label="Clave Cero, inicio"><span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M16 3.5 26 7.3v7.4c0 6.4-4.1 11.5-10 14-5.9-2.5-10-7.6-10-14V7.3l10-3.8Z"/><circle cx="16" cy="13.5" r="3"/><path d="M16 16.5v5"/></svg></span><span>Clave Cero</span></a></header>';
document.body.insertAdjacentHTML('afterbegin', brand);

const sidebar = document.getElementById('site-sidebar');
sidebar.setAttribute('aria-label', 'Navegación principal');
sidebar.innerHTML = '<nav class="side-nav">' + links.map(([href, label, icon]) =>
  '<a class="side-link' + (currentPath === href ? ' active' : '') + '" href="' + href + '">' + icon + label + '</a>'
).join('') + '</nav>';
