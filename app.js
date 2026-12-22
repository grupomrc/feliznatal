(() => {
'use strict';
const H = window.HISTORIA, $ = id => document.getElementById(id), corpo = document.body;
const CORES = ['#e0475f', '#ffcf5c', '#f3b6a8', '#5cc0c0', '#f2f8f7'];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NL = H.lembrancas.length, TOTAL = NL + H.presentes.length + 1;
const abertos = new Set();
let jaConcluiu = false;

/* ---------- estados: introducao, descendo, acesa, modal, concluido ---------- */
function estado(e) { corpo.dataset.estado = e; }
const espera = ms => new Promise(r => setTimeout(r, calmo ? 0 : ms));
const MOLA = 'cubic-bezier(.22,1,.36,1)';
const anima = (el, quadros, ms, easing = MOLA) => el.animate(quadros, { duration: calmo ? 1 : ms, easing, fill: 'both' });

/* ---------- itens sobre a árvore (posições em pixels da imagem de 1024x1536) ---------- */
const VIDROS = ['vermelha', 'dourada', 'rosa', 'petroleo'].map(n => `imagens/bola-${n}.webp`);
const POS = [[505,290],[398,455],[628,500],[298,690],[590,722],[196,925],[440,915],[792,945],[330,1120],[655,1135]];
const VIDRO = [0, 1, 3, 2, 0, 3, 1, 2, 0, 1];
const vidro = i => VIDROS[VIDRO[i % 10]];
const PRES = [[205, 1246], [492, 1290], [812, 1240]];
const pc = (v, t) => (v / t * 100).toFixed(2) + '%';
$('itens').innerHTML = H.lembrancas.map((l, i) => { const [x, y] = POS[i % 10];
  return `<button type="button" class="item enfeite" data-tipo="bola" data-i="${i}" aria-label="Lembrança ${i + 1}" style="left:${pc(x, 1024)};top:${pc(y - 20, 1536)};--t:${(2.6 + (i * 7 % 10) / 6).toFixed(2)}s;--a:-${(i * 1.7 % 5).toFixed(1)}s;--d:${(y / 700).toFixed(2)}s"><span class="corpo"><img src="${vidro(i)}" alt=""><img class="mini" data-foto="${i}" alt=""></span></button>`; }).join('')
  + H.presentes.map((p, i) => { const [x, y] = PRES[i % 3]; return `<button type="button" class="item presente" data-tipo="presente" data-i="${i}" aria-label="Presente ${i + 1}" style="left:${pc(x, 1024)};top:${pc(y, 1536)};--d:2.2s"><span class="corpo"><img src="imagens/presente-${i % 3 + 1}.webp" alt=""></span></button>`; }).join('');

/* ---------- luzes: um cometa desce em espiral e acende cada lâmpada ---------- */
const Luzes = (() => {
  const c = $('luzes'), g = c.getContext('2d'), DUR = 3400;
  const larg = y => { const p = [[120,30],[300,150],[500,225],[700,310],[900,385],[1100,425],[1330,450]]; for (let i = 1; i < p.length; i++) if (y <= p[i][0]) { const [a, b] = p[i - 1], [d, e] = p[i]; return b + (e - b) * (y - a) / (d - a); } return 450; };
  const esp = t => { const y = 130 + 1150 * t ** .92, a = t * Math.PI * 15; return { x: 508 + larg(y) * Math.sin(a), y: y + Math.cos(a) * 26, frente: Math.cos(a) }; };
  const pts = []; let u = null;
  for (let t = 0; t < 1; t += .0004) { const p = esp(t); if (p.frente < .12) { u = null; continue; } if (!u || Math.hypot(p.x - u.x, p.y - u.y) > 46) { pts.push({ x: p.x + Math.sin(t * 9e3) * 7, y: p.y + Math.cos(t * 7e3) * 9, t, f: Math.random() * 7, v: .5 + Math.random() * 1.1, cor: pts.length % 6 === 3 ? 1 : 0 }); u = p; } }
  const sprite = cores => { const s = document.createElement('canvas'); s.width = s.height = 64; const q = s.getContext('2d'), r = q.createRadialGradient(32, 32, 0, 32, 32, 32); cores.forEach(([o, k]) => r.addColorStop(o, k)); q.fillStyle = r; q.fillRect(0, 0, 64, 64); return s; };
  const S = [sprite([[0, '#fffdf2'], [.09, '#fff0c0'], [.2, '#ffc24ea0'], [.5, '#ff9d2a2e'], [1, '#ff9d2a00']]), sprite([[0, '#fff'], [.1, '#ffe0d4'], [.22, '#ff8f7d99'], [.5, '#ff5d5d26'], [1, '#ff5d5d00']])];
  let k = 1, t0 = 0, vivo = false, fagulhas = [], ant = 0;
  const medir = () => { const r = Math.min(devicePixelRatio || 1, 2); c.width = c.clientWidth * r; c.height = c.clientHeight * r; k = c.width / (1024 * 1.3); };
  const ponto = (s, x, y, d, a) => { g.globalAlpha = a; g.drawImage(s, (x + 153.6) * k - d * k / 2, (y + 153.6) * k - d * k / 2, d * k, d * k); };
  function quadro(agora) {
    if (!vivo) return; requestAnimationFrame(quadro);
    if (corpo.dataset.estado === 'concluido') return;
    const dt = Math.min(50, agora - ant) / 1000; ant = agora; const e = calmo ? 2 : (agora - t0) / DUR, suave = e < 1 ? e * e * (3 - 2 * e) : 1;
    g.clearRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter';
    for (const p of pts) { const d = e >= 1 ? 1 : Math.min(1, Math.max(0, (suave - p.t) * 14)); if (!d) continue;
      const estouro = e < 1.3 ? Math.max(0, 1 - Math.abs(suave - p.t) * 12) : 0, tw = calmo ? .85 : .72 + .28 * Math.sin(agora / 1000 * p.v * 2 + p.f); ponto(S[p.cor], p.x, p.y, 62 + estouro * 70, d * tw); }
    if (e < 1) { const p = esp(suave), a = .35 + .65 * Math.max(0, p.frente); ponto(S[0], p.x, p.y, 210, a); if (p.frente > -.2) for (let i = 0; i < 3; i++) fagulhas.push({ x: p.x, y: p.y, vx: (Math.random() - .5) * 130, vy: (Math.random() - .6) * 110, v: 1 }); }
    fagulhas = fagulhas.filter(f => (f.v -= dt * .9) > 0); for (const f of fagulhas) { f.vy += 150 * dt; f.x += f.vx * dt; f.y += f.vy * dt; ponto(S[0], f.x, f.y, 34 * f.v + 6, f.v); }
    g.globalAlpha = 1;
  }
  addEventListener('resize', () => vivo && medir());
  return { acender() { medir(); vivo = true; t0 = ant = performance.now(); requestAnimationFrame(quadro); } };
})();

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
fotos.forEach((p, i) => p.then(s => document.querySelector(`[data-foto="${i}"]`).setAttribute('src', s)));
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

/* ---------- janelas: cada item voa do lugar dele na árvore e volta ---------- */
let origem = null, saindo = false;
const noTree = (t, i) => document.querySelector(`[data-tipo=${t}]${t === 'estrela' ? '' : `[data-i="${i}"]`}`);
function salto(peca, item) { const a = item.querySelector('.corpo').getBoundingClientRect(), b = peca.getBoundingClientRect(); return `translate(${a.x + a.width / 2 - b.x - b.width / 2}px,${a.y + a.height / 2 - b.y - b.height / 2}px) scale(${a.width / b.width})`; }
function abrir(d, peca) {
  estado('modal'); d.classList.remove('saindo'); d.showModal(); d.scrollTop = 0;
  if (peca) { peca.getAnimations().forEach(a => a.cancel()); d.style.overflow = 'visible'; const de = salto(peca, origem); origem.classList.add('fora'); return anima(peca, [{ transform: de }, { transform: 'none' }], 900).finished.then(() => { d.style.overflow = ''; }, () => {}); }
}
async function sair(d) {
  if (saindo) return; saindo = true;
  const peca = d.id === 'dlgBola' ? document.querySelector('.bola') : d.id === 'dlgPresente' ? $('caixa') : null;
  if (d.id === 'dlgPresente') { palco.classList.remove('sobe'); await espera(1150); }
  d.classList.add('saindo');
  textoEl.getAnimations().forEach(x => x instanceof CSSAnimation || x.cancel());
  if (peca) { d.scrollTop = 0; d.style.overflow = palco.style.overflow = 'visible'; peca.getAnimations().forEach(a => a.cancel()); await anima(peca, [{ transform: 'none' }, { transform: salto(peca, origem) }], 750, 'cubic-bezier(.5,0,.2,1)').finished.catch(() => {}); origem.classList.remove('fora'); }
  else await espera(450);
  d.close(); d.style.overflow = ''; if (peca) peca.getAnimations().forEach(a => a.cancel());
  d.classList.remove('saindo'); saindo = false; aoFechar();
}
function aoFechar() { if (abertos.size === TOTAL && !jaConcluiu) { jaConcluiu = true; setTimeout(concluir, 1100); } else estado('acesa'); }
document.querySelectorAll('.dlg').forEach(d => {
  d.querySelector('.fechar').onclick = () => sair(d);
  d.addEventListener('cancel', e => { e.preventDefault(); sair(d); });
  d.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); sair(d); } });
  d.addEventListener('click', e => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) sair(d); } });
});

let atual = 0;
const bolaEl = document.querySelector('.bola'), textoEl = document.querySelector('.bola-texto');
function preencher(i) {
  atual = i; const l = H.lembrancas[i]; marcar('bola', i); $('bolaVidro').src = vidro(i);
  $('bolaTitulo').textContent = l.titulo; $('bolaLegenda').textContent = l.legenda; $('bolaNum').textContent = `${i + 1} de ${NL}`;
  $('bolaFoto').alt = l.titulo; $('bolaFoto').removeAttribute('src'); fotos[i].then(s => { if (atual === i) $('bolaFoto').src = s; });
}
let trocando = false;
async function trocar(lado) {
  if (trocando || saindo) return; trocando = true;
  const fora = -lado * innerWidth * .75;
  const some = anima(bolaEl, [{ transform: 'none', opacity: 1 }, { transform: `translateX(${fora}px) rotate(${-lado * 16}deg)`, opacity: 0 }], 320, 'cubic-bezier(.5,0,.8,.4)');
  anima(textoEl, [{ opacity: 1 }, { opacity: 0 }], 250); await some.finished.catch(() => {});
  if (!saindo) { origem.classList.remove('fora'); preencher((atual + lado + NL) % NL); origem = noTree('bola', atual); origem.classList.add('fora');
    anima(bolaEl, [{ transform: `translateX(${-fora}px) rotate(${lado * 16}deg)`, opacity: 0 }, { transform: 'translateX(0) rotate(-3deg)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], 850);
    anima(textoEl, [{ opacity: 0, transform: `translateX(${lado * 24}px)` }, { opacity: 1, transform: 'none' }], 700); }
  await espera(260); trocando = false;
}
$('bolaAnt').onclick = () => trocar(-1);
$('bolaProx').onclick = () => trocar(1);
$('dlgBola').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') trocar(-1); if (e.key === 'ArrowRight') trocar(1); });
{ let x0, y0; const d = $('dlgBola'); d.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  d.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) trocar(dx < 0 ? 1 : -1); }); }

const palco = document.querySelector('.palco');
async function mostrarPresente(i) {
  const p = H.presentes[i], n = i % 3 + 1; origem = noTree('presente', i); marcar('presente', i);
  $('caixaCorpo').src = `imagens/presente-${n}-caixa.webp`; $('caixaTampa').src = `imagens/presente-${n}-tampa.webp`; palco.classList.remove('sobe'); palco.style.overflow = 'visible';
  $('cartao').className = 'cartao ' + (p.tipo === 'vale' ? 'vale' : 'bilhete');
  $('presTitulo').textContent = p.titulo; $('presTexto').textContent = p.texto; $('presValidade').textContent = p.validade || ''; $('presValidade').hidden = !p.validade;
  await Promise.race([Promise.all([$('caixaCorpo').decode(), $('caixaTampa').decode()]).catch(() => {}), espera(800)]);
  await abrir($('dlgPresente'), $('caixa')); if (!saindo) palco.classList.add('sobe');
}
$('presGuardar').onclick = () => sair($('dlgPresente'));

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
function mostrarEstrela() { marcar('estrela'); $('parteContador').hidden = false; $('parteCarta').hidden = true; $('abrirCarta').classList.remove('abrindo'); tempo(); relogio = setInterval(tempo, 1000); abrir($('dlgEstrela')); }
$('dlgEstrela').addEventListener('close', () => clearInterval(relogio));
$('abrirCarta').onclick = async () => {
  if ($('abrirCarta').classList.contains('abrindo')) return; $('abrirCarta').classList.add('abrindo'); await espera(1350); if (saindo || !$('dlgEstrela').open) return;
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
  if (corpo.dataset.estado === 'introducao') { if (t === 'estrela') descer(); return; }
  if (corpo.dataset.estado !== 'acesa') return;
  if (t === 'bola') { origem = g; textoEl.getAnimations().forEach(a => a instanceof CSSAnimation || a.cancel()); preencher(i); abrir($('dlgBola'), bolaEl); } else if (t === 'presente') { estado('modal'); mostrarPresente(i); } else mostrarEstrela();
}
$('itens').addEventListener('click', e => { const g = e.target.closest('.item'); if (g) tocar(g); });
$('estrela').addEventListener('click', () => tocar($('estrela')));

/* ---------- estrela: posição no céu, na árvore e o caminho entre as duas ---------- */
const astro = $('estrela'), arv = $('arvore'), DESCIDA = 3200;
let naArvore = false;
const noCeu = () => { const l = Math.min(innerWidth * .3, 170); return { x: innerWidth / 2, y: innerHeight * .24, l }; };
const noTopo = () => ({ x: arv.offsetLeft + arv.offsetWidth * .4945, y: arv.offsetTop + arv.offsetHeight * .011, l: Math.max(arv.offsetWidth * .125, 44) });
const pose = (p, base) => `translate3d(${(p.x - p.l / 2).toFixed(2)}px,${(p.y - p.l / 2).toFixed(2)}px,0) scale(${(p.l / base).toFixed(4)})`;
let lado = 0;
function posicionar() { if (corpo.dataset.estado === 'descendo') return; if (!naArvore) lado = noCeu().l; const p = naArvore ? noTopo() : noCeu(); if (naArvore) lado = p.l; astro.style.setProperty('--lado', lado + 'px'); astro.style.transform = pose(p, lado); }
addEventListener('resize', posicionar); posicionar();
const suave = t => t * t * t * (t * (6 * t - 15) + 10), lim = t => Math.min(1, Math.max(0, t));
function trajeto() { // desce rumo ao centro, diminui e sobe até a ponta da árvore
  const a = noCeu(), b = noTopo(), q = [];
  for (let i = 0; i <= 60; i++) { const t = i / 60, m = suave(lim((t - .12) / .8)), d = Math.sin(Math.PI * lim(t / .94) ** .8) ** 2; q.push({ transform: pose({ x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m + innerHeight * .17 * d, l: a.l + (b.l - a.l) * m }, lado) }); }
  return astro.animate(q, { duration: calmo ? 1 : DESCIDA, easing: 'linear', fill: 'forwards' });
}

/* ---------- da abertura à árvore: tudo espera o toque ---------- */
const prontas = [...document.querySelectorAll('.mundo img,.pinheiro,.item img:not(.mini)')].map(im => im.decode().catch(() => {}));
for (const n of [1, 2, 3]) for (const q of ['caixa', 'tampa']) new Image().src = `imagens/presente-${n}-${q}.webp`;
async function descer() {
  estado('descendo'); Som.iniciar();
  await Promise.all([espera(380), Promise.race([Promise.all(prontas), new Promise(r => setTimeout(r, 6000))])]);
  corpo.classList.add('desceu'); Neve.descida();
  const voo = trajeto(); await voo.finished.catch(() => {});
  naArvore = true; estado('pousada'); posicionar(); voo.cancel(); acender();
}
function acender() {
  corpo.classList.add('lit'); Luzes.acender(); arv.inert = false; astro.setAttribute('aria-label', 'Estrela: nosso tempo juntos e a carta');
  astro.querySelector('.astro-flutua').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.45)', offset: .3 }, { transform: 'scale(1)' }], { duration: calmo ? 1 : 1400, easing: 'ease-in-out' }); estado('acesa');
}

/* ---------- textos da abertura ---------- */
{ const i = new Date(H.inicio), h = new Date(), ano = h.getMonth() < 6 ? h.getFullYear() - 1 : h.getFullYear();
  const natal = Math.max(1, ano - i.getFullYear() + (i <= new Date(i.getFullYear(), 11, 25, 23, 59) ? 1 : 0));
  $('mensagem').append(...H.abertura.map((t, n) => { const p = document.createElement('p'); p.textContent = t.replace('{natal}', natal + 'º'); p.style.setProperty('--n', n); return p; })); }
$('astros').innerHTML = Array.from({ length: 64 }, (_, i) => { const d = i % 9 === 0 ? 2.6 : 1 + Math.random() * 1.1; return `<i style="left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() ** 1.3 * 88).toFixed(1)}%;width:${d.toFixed(1)}px;height:${d.toFixed(1)}px;--o:${(.45 + Math.random() * .55).toFixed(2)};--t:${(1.6 + Math.random() * 3.6).toFixed(1)}s;--a:-${(Math.random() * 6).toFixed(1)}s"></i>`; }).join('');

/* ---------- final ---------- */
$('finalTitulo').textContent = H.final.titulo; $('finalTexto').textContent = H.final.texto;
if (H.final.imagem) { const im = $('finalImg'); im.onload = () => im.hidden = false; im.src = H.final.imagem; }
$('coracoes').innerHTML = Array.from({ length: 22 }, (_, i) => { const w = 16 + (i * 13) % 34; return `<svg viewBox="0 0 24 24" width="${w}" style="left:${(i * 37) % 100}%;--b:${(i * 23) % 100}%;--dx:${(i * 29) % 90 - 45}px;--r:${(i * 31) % 60 - 30}deg;animation-duration:${7 + (i * 7) % 8}s;animation-delay:${-(i * 5) % 13}s"><path d="M12 21C-4 11 3 2 8 3c2 0 4 2 4 4 0-2 2-4 4-4 5-1 12 8-4 18z"/></svg>`; }).join('');
function concluir() { estado('concluido'); $('final').hidden = false; arv.inert = astro.inert = true; $('finalTitulo').focus(); }
$('rever').onclick = async () => { $('final').classList.add('saindo'); await espera(800); $('final').classList.remove('saindo'); $('final').hidden = true; arv.inert = astro.inert = false; estado('acesa'); astro.focus({ focusVisible: false }); };
$('recomecar').onclick = () => location.reload();

/* ---------- neve: três camadas, cada floco com vida própria ---------- */
const Neve = (() => {
  const c = $('neve'), g = c.getContext('2d'); let W, A, fl, ant = 0, t0 = -1e9;
  const sprite = nitidez => { const s = document.createElement('canvas'); s.width = s.height = 48; const q = s.getContext('2d'), r = q.createRadialGradient(24, 24, 0, 24, 24, 24); r.addColorStop(0, '#fff'); r.addColorStop(nitidez, '#ffffffd9'); r.addColorStop(1, '#fff0'); q.fillStyle = r; q.fillRect(0, 0, 48, 48); return s; };
  const nitido = sprite(.42), macio = sprite(.08), al = (a, b) => a + Math.random() * (b - a);
  //             parte  tamanho    segundos  opacidade  balanço   câmera
  const CAMADAS = [[.55, [1.6, 3.2], [14, 22], [.3, .65], [4, 12], .25], [.33, [3.4, 6], [8, 15], [.5, .95], [10, 24], .6], [.12, [10, 20], [5, 10], [.18, .42], [18, 44], 1.2]];
  const nascer = (p, topo) => { const [, d, s, o, b] = p.c; p.d = al(...d); p.v = (A + 40) / al(...s); p.o = al(...o); p.b = al(...b); p.w = al(.35, .95); p.f = al(0, 7); p.f2 = al(0, 7); p.dx = al(-9, 9); p.x = al(-20, W + 20); p.y = topo ? al(-60, -20) : al(-20, A); return p; };
  const medir = () => { const r = Math.min(devicePixelRatio || 1, 2); W = innerWidth; A = innerHeight; c.width = W * r; c.height = A * r; g.setTransform(r, 0, 0, r, 0, 0); const n = Math.min(210, Math.round(W * A / 2600)); fl = CAMADAS.flatMap(k => Array.from({ length: Math.round(n * k[0]) }, () => nascer({ c: k }))); };
  const pinta = t => { const dt = Math.min(50, t - ant) / 1000; ant = t; const e = (t - t0) / DESCIDA, cam = e > 0 && e < 1 ? Math.sin(Math.PI * e) ** 2 * A * .55 : 0; g.clearRect(0, 0, W, A);
    for (const p of fl) { p.y += (p.v - cam * p.c[5]) * dt; p.x += p.dx * dt; if (p.y > A + 24) nascer(p, true); else if (p.y < -64) p.y = A + 20; const s = t / 1000 * p.w;
      g.globalAlpha = p.o * (.82 + .18 * Math.sin(s * 1.7 + p.f2)); g.drawImage(p.c === CAMADAS[2] ? macio : nitido, p.x + Math.sin(s + p.f) * p.b + Math.sin(s * 2.3 + p.f2) * p.b * .3 - p.d / 2, p.y - p.d / 2, p.d, p.d); }
    if (!calmo) requestAnimationFrame(pinta); };
  medir(); let larg = innerWidth; addEventListener('resize', () => { if (innerWidth !== larg || innerHeight > A) { larg = innerWidth; medir(); if (calmo) pinta(0); } }); pinta(0);
  return { descida() { t0 = performance.now(); } };
})();
})();
