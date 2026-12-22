(() => {
'use strict';
const H = window.HISTORIA, $ = id => document.getElementById(id), corpo = document.body;
const CORES = ['#e0475f', '#ffcf5c', '#f3b6a8', '#5cc0c0', '#f2f8f7'];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NL = H.lembrancas.length, TOTAL = NL + H.presentes.length + 1;
const abertos = new Set();
let jaConcluiu = false;

/* ---------- estados: introducao, apagada, acesa, modal, concluido ---------- */
function estado(e) { corpo.dataset.estado = e; }

/* ---------- desenho da vila ---------- */
const pinheiro = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M-3 0h6v12h-6z" fill="#3b2a35"/><path d="M0-78L17-42H9L25-18H14L32 4H-32L-14-18H-25L-9-42H-17Z"/></g>`;
const casa = (x, y, s, c, t, cedo = '') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M22-74h11v28h-11z" fill="${c}"/><path d="M-36-40H36V4H-36Z" fill="${c}"/><path d="M-46-37L0-76 46-37Z" fill="${t}"/><path d="M-46-37L0-76 46-37 38-37 0-66-38-37Z" fill="#f2f8f7"/><path class="jan ${cedo}" d="M-25-26h15v15h-15zM10-26h15v15h-15z"/><path d="M-6-20H6V4H-6Z" fill="#0a2a3a"/></g>`;
$('vila').innerHTML = `<svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice">
<path fill="#4d7480" d="M0 175Q140 70 300 150T590 120T900 140T1200 100V420H0Z"/>
${[[60,150,.7],[250,140,.8],[440,150,.65],[500,140,.8],[690,138,.7],[745,146,.85],[960,140,.8],[1130,125,.7]].map(p => pinheiro(...p, '#2c5a66')).join('')}
<path fill="#a9c8cb" d="M0 235Q200 140 430 215T820 200T1200 190V420H0Z"/>
${casa(150,212,.95,'#b04a5a','#6d2b42')}${casa(330,205,.8,'#d98a6a','#8a3d49','cedo')}${casa(462,226,.9,'#7a4b6b','#46304f','cedo')}${casa(590,232,.72,'#c8606a','#6d2b42','cedo')}${casa(733,220,.95,'#d98a6a','#8a3d49','cedo')}${casa(900,208,.8,'#7a4b6b','#46304f')}${casa(1070,206,1,'#b04a5a','#6d2b42')}
${[[60,250,1],[240,240,1.1],[400,250,1],[525,258,.8],[665,256,.9],[810,246,1.1],[985,236,1],[1160,235,1.1]].map(p => pinheiro(...p, '#1c4a50')).join('')}
<path fill="#dbeaea" d="M0 290Q260 225 520 275T1200 250V420H0Z"/><path fill="#f2f8f7" d="M0 350Q330 290 640 330T1200 325V420H0Z"/></svg>`;

{ let q = 7; const z = () => (q = q * 16807 % 2147483647) / 2147483647;
  document.querySelector('.estrelas').innerHTML = `<svg>${Array.from({ length: 90 }, () => `<circle cx="${(z() * 100).toFixed(1)}%" cy="${(z() ** 1.4 * 100).toFixed(1)}%" r="${(.6 + z()).toFixed(1)}" fill="${z() > .8 ? '#ffe3a1' : '#fff'}" opacity="${(.4 + z() * .6).toFixed(2)}"/>`).join('')}</svg>`; }

/* ---------- desenho da árvore: camadas de papel recortado ---------- */
function camada(topo, base, meia, topoMeia, cor, n) {
  const l = meia * 2 / n; let d = `M${200 - topoMeia} ${topo}Q${200 - meia * .45} ${(topo + base) / 2} ${200 - meia} ${base}`;
  for (let i = 0; i < n; i++) d += `a${l / 2} ${l / 2.6} 0 0 0 ${l} 0`;
  d += `Q${200 + meia * .45} ${(topo + base) / 2} ${200 + topoMeia} ${topo}Z`;
  return `<path d="${d}" transform="translate(0 7)" fill="#0a2a3a" opacity=".28"/><path class="camada" d="${d}" fill="${cor}"/>`;
}
const CAM = [[330,490,178,50,'#1d6a5c',9],[262,412,150,42,'#26806a',8],[195,334,120,34,'#1d6a5c',7],[132,254,90,22,'#26806a',6],[66,176,58,3,'#1d6a5c',5]];
function lampadas([topo, base, meia], k) {
  let s = ''; const n = Math.round(meia / 13);
  for (let i = 0; i <= n; i++) { const t = i / n, x = 200 - meia * .82 + t * meia * 1.64, y = base - 24 + Math.sin(t * Math.PI) * 17 - t * 10;
    s += `<circle class="lampada" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" style="--cor:${CORES[(i + k) % 5]};--d:${((y - 60) / 260 + t * .25).toFixed(2)}s"/>`; }
  return s;
}
const POS = [[200,142],[164,208],[240,214],[130,284],[226,296],[92,362],[184,374],[290,360],[134,444],[262,448]];
const pos = i => POS[i] || [60 + (i * 67) % 280, 440];
const bola = (l, i) => { const [x, y] = pos(i), c = CORES[i % 4];
  return `<g class="item" data-tipo="bola" data-i="${i}" role="button" tabindex="0" aria-label="Lembrança ${i + 1}"><g class="corpo">
  <path d="M${x} ${y - 28}v9" stroke="#f2d9a0" stroke-width="1.5"/><rect x="${x - 5}" y="${y - 22}" width="10" height="6" rx="1.5" fill="#d9a441"/>
  <circle cx="${x}" cy="${y}" r="17.5" fill="${c}"/><path d="M${x - 17} ${y - 3}q17 8 34 0v7q-17 8-34 0z" fill="#fff" opacity=".45"/>
  <g class="visto"><clipPath id="c${i}"><circle cx="${x}" cy="${y}" r="14.5"/></clipPath><image data-foto="${i}" x="${x - 14.5}" y="${y - 14.5}" width="29" height="29" preserveAspectRatio="xMidYMid slice" clip-path="url(#c${i})"/></g></g>
  <circle class="foco" cx="${x}" cy="${y}" r="24" pointer-events="all"/></g>`; };
const CAIXAS = [{ x: 82, w: 78, h: 56, c: '#c42f4b', f: '#ffcf5c' }, { x: 200, w: 92, h: 48, c: '#f3b6a8', f: '#c42f4b' }, { x: 318, w: 72, h: 64, c: '#ffcf5c', f: '#17525f' }];
const caixa = (p, i) => { const k = CAIXAS[i % 3], b = 598, x = k.x - k.w / 2, y = b - k.h;
  return `<g class="item presente" data-tipo="presente" data-i="${i}" role="button" tabindex="0" aria-label="Presente ${i + 1}"><g class="corpo">
  <rect x="${x}" y="${y}" width="${k.w}" height="${k.h}" rx="3" fill="${k.c}"/><rect x="${k.x - 6}" y="${y}" width="12" height="${k.h}" fill="${k.f}"/>
  <g class="tampa-svg"><path d="M${k.x} ${y - 9}c-26-4-26-24-12-22 8 1 12 14 12 22 0-8 4-21 12-22 14-2 14 18-12 22z" fill="none" stroke="${k.f}" stroke-width="5"/><rect x="${x - 5}" y="${y - 10}" width="${k.w + 10}" height="15" rx="3" fill="${k.c}"/><rect x="${x - 5}" y="${y - 10}" width="${k.w + 10}" height="15" rx="3" fill="#fff" opacity=".2"/><rect x="${k.x - 6}" y="${y - 10}" width="12" height="15" fill="${k.f}"/></g></g>
  <rect class="foco" x="${x - 8}" y="${y - 32}" width="${k.w + 16}" height="${k.h + 36}" rx="8" pointer-events="all"/></g>`; };
function pontas(n, R, r) { let s = ''; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n - Math.PI / 2, q = i % 2 ? r : R; s += `${(200 + q * Math.cos(a)).toFixed(1)},${(48 + q * Math.sin(a)).toFixed(1)} `; } return s; }
$('svgArvore').innerHTML = `<ellipse cx="200" cy="600" rx="190" ry="15" fill="#0a2a3a" opacity=".16"/><path d="M180 480h40l6 92h-52z" fill="#6b3f3c"/>
${CAM.map((c, k) => camada(...c) + lampadas(c, k)).join('')}${H.lembrancas.map(bola).join('')}${H.presentes.map(caixa).join('')}
<g class="item topo-estrela" data-tipo="estrela" role="button" tabindex="0" aria-label="Estrela: acender a árvore"><g class="corpo"><polygon class="raios" points="${pontas(8, 50, 15)}" fill="#ffcf5c" opacity=".3"/><polygon class="estrela-forma" points="${pontas(5, 30, 14)}" stroke="#fff3cf" stroke-width="3" stroke-linejoin="round"/></g><circle class="foco" cx="200" cy="48" r="36" pointer-events="all"/></g>`;

/* ---------- varal de progresso ---------- */
const catenaria = t => 10 + Math.sin(t * Math.PI) * 14;
{ let d = '', l = ''; for (let i = 0; i < TOTAL; i++) { const t = (i + .5) / TOTAL, x = t * 320, y = catenaria(t); d += (i ? 'L' : 'M0 8L') + x + ' ' + y; l += `<path class="luzinha" style="--cor:${CORES[i % 5]}" d="M${x - 3} ${y}h6q5 9-3 15q-8-6-3-15z"/>`; }
  $('varal').innerHTML = `<svg viewBox="0 0 320 44" aria-hidden="true"><path class="fio" d="${d}L320 8"/>${l}</svg>`; $('varal').setAttribute('aria-valuemax', TOTAL); }
function progresso() { document.querySelectorAll('.luzinha').forEach((e, i) => e.classList.toggle('on', i < abertos.size)); $('varal').setAttribute('aria-valuenow', abertos.size); }
function marcar(tipo, i = 0) { abertos.add(tipo + i); document.querySelector(tipo === 'estrela' ? '.topo-estrela' : `[data-tipo=${tipo}][data-i="${i}"]`).classList.add('aberto'); progresso(); }

/* ---------- fotos, com desenho provisório quando o arquivo não existe ---------- */
const provisoria = n => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#f3c9bd"/><circle cx="112" cy="128" r="34" fill="#c42f4b"/><circle cx="188" cy="128" r="34" fill="#17525f"/><path d="M50 262q0-86 62-86 38 0 38 40 0-40 38-40 62 0 62 86z" fill="#8f1f3a"/><text x="150" y="55" font-family="sans-serif" font-size="22" text-anchor="middle" fill="#263a40">${n}</text></svg>`);
function carregar(src, nome) { return new Promise(ok => { const im = new Image(); im.onload = () => ok(src); im.onerror = () => ok(provisoria(nome)); im.src = src; }); }
const fotos = H.lembrancas.map((l, i) => carregar(l.foto, `Foto ${i + 1}`));
fotos.forEach((p, i) => p.then(s => document.querySelector(`[data-foto="${i}"]`).setAttribute('href', s)));
const fotosCarta = H.carta.fotos.map((f, i) => carregar(f.foto, `Foto da carta ${i + 1}`));

/* ---------- música ---------- */
const Som = (() => {
  let ctx, vol, tag, mudo = false, ligado = false, prox = 0, timer;
  const n = { D: 293.66, E: 329.63, F: 349.23, G: 392, A: 440, B: 493.88, c: 523.25, d: 587.33, e: 659.25, f: 698.46, C: 261.63 };
  // "Noite Feliz" (Franz Gruber, 1818, domínio público)
  const mel = 'G1.5 A.5 G1 E3 G1.5 A.5 G1 E3 d2 d1 B3 c2 c1 G3 A2 A1 c1.5 B.5 A1 G1.5 A.5 G1 E3 A2 A1 c1.5 B.5 A1 G1.5 A.5 G1 E3 d2 d1 f1.5 d.5 B1 c3 e3 c1.5 G.5 E1 G1.5 F.5 D1 C6'.split(' ').map(s => [n[s[0]], +s.slice(1)]);
  const ac = { C: [130.81, 196, 164.81], G: [98, 146.83, 123.47], F: [87.31, 130.81, 110] }, har = 'CCCCGGCCFFCCFFCCGGCCCGCC', U = .46;
  function nota(f, t, g, dur) { [[1, g], [3.01, g * .16]].forEach(([m, a]) => { const o = ctx.createOscillator(), e = ctx.createGain(); o.frequency.value = f * m; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a, t + .008); e.gain.exponentialRampToValueAtTime(.0004, t + dur / m ** .5); o.connect(e).connect(vol); o.start(t); o.stop(t + dur); }); }
  function volta() { let t = prox; for (const [f, d] of mel) { nota(f * 2, t, .2, 1.9); t += d * U; }
    [...har].forEach((h, b) => ac[h].forEach((f, k) => nota(f * 2, prox + (b * 3 + k) * U, .07, 1.5)));
    prox += 73 * U; }
  function caixinha() { ctx = new (window.AudioContext || window.webkitAudioContext)(); vol = ctx.createGain(); vol.gain.value = mudo ? 0 : .6; vol.connect(ctx.destination); ctx.resume(); prox = ctx.currentTime + .7; volta(); timer = setInterval(() => { if (prox - ctx.currentTime < 4) volta(); }, 1000); }
  function icone() { $('som').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/>${mudo ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M16.5 9q2 3 0 6M19.5 6.5q4 5.5 0 11"/>'}</svg>`; $('som').setAttribute('aria-label', mudo ? 'Ligar a música' : 'Desligar a música'); $('som').setAttribute('aria-pressed', mudo); }
  icone();
  $('som').onclick = () => { mudo = !mudo; if (vol) vol.gain.value = mudo ? 0 : .6; if (tag) tag.muted = mudo; icone(); };
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); if (tag) document.hidden ? tag.pause() : tag.play().catch(() => {}); });
  return { iniciar() { if (ligado) return; ligado = true;
    if (!H.musica) return caixinha();
    tag = new Audio(H.musica); tag.loop = true; tag.volume = .7; tag.muted = mudo; tag.play().catch(() => { tag = null; caixinha(); }); } };
})();

/* ---------- janelas ---------- */
function abrir(d) { estado('modal'); d.showModal(); }
function aoFechar() { if (abertos.size === TOTAL && !jaConcluiu) { jaConcluiu = true; setTimeout(concluir, 700); } else estado('acesa'); }
document.querySelectorAll('.dlg').forEach(d => {
  const sair = () => d.id === 'dlgPresente' ? guardar() : d.close();
  d.querySelector('.fechar').onclick = sair;
  d.addEventListener('cancel', e => { e.preventDefault(); sair(); });
  d.addEventListener('click', e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) sair(); } });
  d.addEventListener('close', aoFechar);
});

let atual = 0;
async function mostrarBola(i, lado = 0) {
  atual = (i + NL) % NL; const eu = atual, l = H.lembrancas[eu], b = document.querySelector('.bola');
  marcar('bola', eu); b.style.setProperty('--cor', CORES[eu % 4]);
  $('bolaTitulo').textContent = l.titulo; $('bolaLegenda').textContent = l.legenda; $('bolaNum').textContent = `${eu + 1} de ${NL}`;
  const s = await fotos[eu]; if (eu !== atual) return;
  $('bolaFoto').src = s; $('bolaFoto').alt = l.titulo;
  if (lado) { b.style.setProperty('--lado', lado * 9 + 'deg'); b.classList.remove('troca'); void b.offsetWidth; b.classList.add('troca'); }
}
$('bolaAnt').onclick = () => mostrarBola(atual - 1, -1);
$('bolaProx').onclick = () => mostrarBola(atual + 1, 1);
$('dlgBola').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') mostrarBola(atual - 1, -1); if (e.key === 'ArrowRight') mostrarBola(atual + 1, 1); });
{ let x0, y0; const d = $('dlgBola'); d.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  d.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) mostrarBola(atual + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }); }

const palco = document.querySelector('.palco'); let guardando = false;
function mostrarPresente(i) {
  const p = H.presentes[i], k = CAIXAS[i % 3]; marcar('presente', i);
  palco.style.setProperty('--cor', k.c); palco.style.setProperty('--fita', k.f); palco.classList.remove('sobe');
  $('cartao').className = 'cartao ' + (p.tipo === 'vale' ? 'vale' : 'bilhete');
  $('presTitulo').textContent = p.titulo; $('presTexto').textContent = p.texto; $('presValidade').textContent = p.validade || ''; $('presValidade').hidden = !p.validade;
  abrir($('dlgPresente')); setTimeout(() => palco.classList.add('sobe'), calmo ? 0 : 450);
}
function guardar() { if (guardando) return; guardando = true; palco.classList.remove('sobe'); setTimeout(() => { guardando = false; $('dlgPresente').close(); }, calmo ? 0 : 950); }
$('presGuardar').onclick = guardar;

const inicio = new Date(H.inicio);
function tempo() {
  const a = new Date(); if (isNaN(inicio) || inicio > a) { $('contador').textContent = 'Confira a data de início em historia.js'; return; }
  let m = (a.getFullYear() - inicio.getFullYear()) * 12 + a.getMonth() - inicio.getMonth();
  const mais = q => { const d = new Date(inicio); d.setDate(1); d.setMonth(d.getMonth() + q); d.setDate(Math.min(inicio.getDate(), new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return d; };
  if (mais(m) > a) m--;
  let s = Math.floor((a - mais(m)) / 1000);
  const v = [[Math.floor(m / 12), 'ano', 'anos'], [m % 12, 'mês', 'meses'], [Math.floor(s / 86400), 'dia', 'dias'], [Math.floor(s / 3600) % 24, 'hora', 'horas'], [Math.floor(s / 60) % 60, 'minuto', 'minutos'], [s % 60, 'segundo', 'segundos']];
  $('contador').innerHTML = v.map(([n, u, p]) => `<div><b>${n}</b>${n === 1 ? u : p}</div>`).join('');
}
let relogio;
function mostrarEstrela() { marcar('estrela'); $('parteContador').hidden = false; $('parteCarta').hidden = true; tempo(); relogio = setInterval(tempo, 1000); abrir($('dlgEstrela')); }
$('dlgEstrela').addEventListener('close', () => clearInterval(relogio));
$('abrirCarta').onclick = async () => {
  const c = $('parteCarta'), fs = await Promise.all(fotosCarta), el = (t, x, k) => { const e = document.createElement(t); if (x) e.textContent = x; if (k) e.className = k; return e; };
  c.replaceChildren(el('h2', H.carta.titulo));
  const ps = H.carta.texto.trim().split(/\n\s*\n/), passo = Math.max(1, Math.ceil(ps.length / (fs.length + 1))); let f = 0;
  const foto = () => { const g = el('figure', '', 'polaroid'), im = el('img'); im.src = fs[f]; im.alt = ''; g.append(im, el('figcaption', H.carta.fotos[f].legenda)); c.append(g); f++; };
  ps.forEach((p, i) => { c.append(el('p', p)); if ((i + 1) % passo === 0 && f < fs.length) foto(); });
  while (f < fs.length) foto();
  c.append(el('p', H.de, 'assina')); $('parteContador').hidden = true; c.hidden = false; c.scrollTop = 0; c.focus();
};

/* ---------- toques na árvore ---------- */
function tocar(g) {
  const t = g.dataset.tipo, i = +g.dataset.i;
  if (corpo.dataset.estado === 'apagada') { if (t === 'estrela') acender(); return; }
  if (corpo.dataset.estado !== 'acesa') return;
  if (t === 'bola') { mostrarBola(i); abrir($('dlgBola')); } else if (t === 'presente') mostrarPresente(i); else mostrarEstrela();
}
$('svgArvore').addEventListener('click', e => { const g = e.target.closest('.item'); if (g) tocar(g); });
$('svgArvore').addEventListener('keydown', e => { const g = e.target.closest('.item'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tocar(g); } });
function acender() { corpo.classList.add('lit'); Som.iniciar(); document.querySelector('.topo-estrela').setAttribute('aria-label', 'Estrela: nosso tempo juntos e a carta'); estado('acesa'); }

/* ---------- introdução ---------- */
document.querySelector('.intro-para').textContent = `Para ${H.para}`; document.querySelector('.intro-de').textContent = `com amor, ${H.de}`;
let fimIntro;
function entrar() { if (corpo.dataset.estado !== 'introducao') return; clearTimeout(fimIntro); estado('apagada'); $('arvore').inert = false; }
$('intro').onclick = entrar;
fimIntro = setTimeout(entrar, 5500);

/* ---------- final ---------- */
$('finalTitulo').textContent = H.final.titulo; $('finalTexto').textContent = H.final.texto;
if (H.final.imagem) { const im = $('finalImg'); im.onload = () => im.hidden = false; im.src = H.final.imagem; }
$('coracoes').innerHTML = Array.from({ length: 22 }, (_, i) => { const w = 16 + (i * 13) % 34; return `<svg viewBox="0 0 24 24" width="${w}" style="left:${(i * 37) % 100}%;--b:${(i * 23) % 100}%;--dx:${(i * 29) % 90 - 45}px;--r:${(i * 31) % 60 - 30}deg;animation-duration:${7 + (i * 7) % 8}s;animation-delay:${-(i * 5) % 13}s"><path d="M12 21C-4 11 3 2 8 3c2 0 4 2 4 4 0-2 2-4 4-4 5-1 12 8-4 18z"/></svg>`; }).join('');
function concluir() { estado('concluido'); $('final').hidden = false; $('arvore').inert = true; $('finalTitulo').focus(); }
$('rever').onclick = () => { $('final').hidden = true; $('arvore').inert = false; estado('acesa'); document.querySelector('.topo-estrela').focus({ focusVisible: false }); };
$('recomecar').onclick = () => location.reload();

/* ---------- neve ---------- */
{ const c = $('neve'), g = c.getContext('2d'); let W, A, fl;
  const medir = () => { const r = Math.min(devicePixelRatio || 1, 2); W = innerWidth; A = innerHeight; c.width = W * r; c.height = A * r; g.setTransform(r, 0, 0, r, 0, 0); fl = Array.from({ length: Math.min(120, Math.round(W * A / 7000)) }, () => ({ x: Math.random() * W, y: Math.random() * A, r: 1 + Math.random() * 2.2, v: .3 + Math.random() * .7, f: Math.random() * 6 })); };
  const pinta = t => { g.clearRect(0, 0, W, A); g.fillStyle = '#ffffffc8'; g.beginPath(); for (const p of fl) { p.y += p.v; if (p.y > A + 4) { p.y = -4; p.x = Math.random() * W; } const x = p.x + Math.sin(t / 1400 + p.f) * 12; g.moveTo(x + p.r, p.y); g.arc(x, p.y, p.r, 0, 7); } g.fill(); if (!calmo) requestAnimationFrame(pinta); };
  medir(); let larg = innerWidth; addEventListener('resize', () => { if (innerWidth !== larg || innerHeight > A) { larg = innerWidth; medir(); if (calmo) pinta(0); } }); pinta(0); }
})();
