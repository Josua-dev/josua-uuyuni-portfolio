// OwaGuard card art: mounts the SVG dashboard into [data-owa-3d] hosts.
// Source: C:\Users\joshu\Downloads\OwaGuard card.html (user-supplied card art).
export function mountOwa(host) {
  if (!host) return;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="130 50 660 460" role="img" aria-label="OwaGuard fraud monitoring dashboard with a shield" style="width:100%;height:100%;display:block">
<defs>
<radialGradient id="ogb" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#7aa5f7"/><stop offset="1" stop-color="#153e9f"/></radialGradient>
<radialGradient id="oga" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#d98a06"/></radialGradient>
<linearGradient id="ogs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b78f0"/><stop offset="1" stop-color="#1a47b8"/></linearGradient>
<filter id="ogf" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1300" height="1000"><feDropShadow dx="0" dy="16" stdDeviation="16" flood-color="#14316b" flood-opacity=".22"/></filter>
</defs>
<rect width="884" height="554" fill="#e8f0fe"/>
<g fill="none" stroke="#2563eb" stroke-opacity=".18" stroke-width="3"><circle cx="442" cy="277" r="255"/><circle cx="442" cy="277" r="185"/></g>
<g transform="rotate(-4 412 277)" filter="url(#ogf)">
<rect x="232" y="92" width="360" height="370" rx="24" fill="#16161d"/>
<rect x="242" y="102" width="340" height="350" rx="16" fill="#fff"/>
<circle cx="268" cy="126" r="7" fill="#2563eb"/><rect x="284" y="121" width="96" height="10" rx="5" fill="#16161d"/><rect x="502" y="118" width="60" height="16" rx="8" fill="#dcfce7"/>
<rect x="262" y="198" width="16" height="28" rx="4" fill="#7aa5f7"/><rect x="288" y="182" width="16" height="44" rx="4" fill="#7aa5f7"/><rect x="314" y="192" width="16" height="34" rx="4" fill="#7aa5f7"/><rect x="340" y="170" width="16" height="56" rx="4" fill="#7aa5f7"/><rect x="366" y="186" width="16" height="40" rx="4" fill="#7aa5f7"/><rect x="392" y="164" width="16" height="62" rx="4" fill="#7aa5f7"/><rect x="418" y="178" width="16" height="48" rx="4" fill="#7aa5f7"/><rect x="444" y="142" width="16" height="84" rx="4" fill="#f0691f"/><rect x="470" y="174" width="16" height="52" rx="4" fill="#7aa5f7"/><rect x="496" y="188" width="16" height="38" rx="4" fill="#7aa5f7"/><rect x="522" y="166" width="16" height="60" rx="4" fill="#7aa5f7"/><rect x="548" y="180" width="16" height="46" rx="4" fill="#7aa5f7"/><rect x="262" y="262" width="300" height="30" rx="8" fill="#f3f6fb"/><circle cx="280" cy="277" r="7" fill="#e0383e"/><rect x="298" y="273" width="150" height="8" rx="4" fill="#b9c4d6"/><rect x="512" y="271" width="36" height="12" rx="6" fill="#e0383e" opacity=".25"/><rect x="262" y="302" width="300" height="30" rx="8" fill="#f3f6fb"/><circle cx="280" cy="317" r="7" fill="#f0691f"/><rect x="298" y="313" width="120" height="8" rx="4" fill="#b9c4d6"/><rect x="512" y="311" width="36" height="12" rx="6" fill="#f0691f" opacity=".25"/><rect x="262" y="342" width="300" height="30" rx="8" fill="#f3f6fb"/><circle cx="280" cy="357" r="7" fill="#2563eb"/><rect x="298" y="353" width="170" height="8" rx="4" fill="#b9c4d6"/><rect x="512" y="351" width="36" height="12" rx="6" fill="#2563eb" opacity=".25"/><rect x="262" y="382" width="300" height="30" rx="8" fill="#f3f6fb"/><circle cx="280" cy="397" r="7" fill="#2563eb"/><rect x="298" y="393" width="135" height="8" rx="4" fill="#b9c4d6"/><rect x="512" y="391" width="36" height="12" rx="6" fill="#2563eb" opacity=".25"/>
</g>
<g transform="translate(548 250)" filter="url(#ogf)">
<path d="M80 0 L160 30 V100 C160 158 127 196 80 216 C33 196 0 158 0 100 V30 Z" fill="url(#ogs)"/>
<path d="M80 18 L143 42 V100 C143 145 119 178 80 196 C41 178 17 145 17 100 V42 Z" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>
<path d="M46 104 L72 130 L118 78" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<g transform="translate(150 196) rotate(-6)" filter="url(#ogf)">
<rect width="168" height="76" rx="16" fill="#fff"/><path d="M36 20 L56 56 H16 Z" fill="#e0383e"/><rect x="34" y="34" width="4" height="10" fill="#fff"/><circle cx="36" cy="49" r="2.6" fill="#fff"/>
<rect x="70" y="24" width="78" height="10" rx="5" fill="#16161d"/><rect x="70" y="44" width="58" height="8" rx="4" fill="#b9c4d6"/>
</g>
<circle class="og-ball" style="animation-delay:-1.3s" cx="170" cy="108" r="32" fill="url(#ogb)"/><circle class="og-ball" style="animation-delay:-2.6s" cx="704" cy="102" r="22" fill="url(#ogb)"/><circle class="og-ball" style="animation-delay:-3.9s" cx="226" cy="438" r="20" fill="url(#ogb)"/><circle class="og-ball" style="animation-delay:-5.2s" cx="742" cy="226" r="34" fill="url(#oga)"/>
</svg>
`;
  host.innerHTML = svg;
  const style = document.createElement('style');
  style.textContent = `
    .og-ball{animation:oga-float 5s ease-in-out infinite}
    @keyframes oga-float{50%{transform:translateY(-14px)}}
    @media(prefers-reduced-motion:reduce){.og-ball{animation:none}}
  `;
  host.prepend(style);
}
document.querySelectorAll('[data-owa-3d]').forEach(mountOwa);
