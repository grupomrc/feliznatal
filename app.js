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
const vivas = new Set(); // animações da cena aberta: são desfeitas juntas quando ela fecha
const anima = (el, quadros, ms, easing = MOLA, delay = 0) => { const a = el.animate(quadros, { duration: calmo ? 1 : ms, delay: calmo ? 0 : delay, easing, fill: 'both' }); vivas.add(a); a.fim = a.finished.catch(() => {}); return a; };
const limpar = () => { vivas.forEach(a => a.cancel()); vivas.clear(); };
const criar = (html, pai) => { const t = document.createElement('template'); t.innerHTML = html.trim(); const e = t.content.firstElementChild; if (pai) pai.append(e); return e; };
const ESTRELA5 = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l3.1 6.9 7.4.8-5.5 5 1.6 7.4L12 17.8 5.4 21.6 7 14.2 1.5 9.2l7.4-.8z"/></svg>';

/* ---------- itens sobre a árvore (posições em pixels da imagem de 1024x1536) ---------- */
const VIDROS = ['vermelha', 'dourada', 'rosa', 'petroleo'].map(n => `imagens/bola-${n}.webp`);
const POS = [[505,300],[402,480],[622,502],[302,712],[512,742],[718,722],[205,975],[405,1012],[612,1018],[815,980]]; // níveis de 1, 2, 3 e 4 bolas
const VIDRO = [0, 1, 3, 2, 0, 1, 3, 1, 2, 0];
const vidro = i => VIDROS[VIDRO[i % 10]];
const PRES = [[205, 1246], [500, 1282], [812, 1240]];
const pc = (v, t) => (v / t * 100).toFixed(2) + '%';
$('itens').innerHTML = H.lembrancas.map((l, i) => { const [x, y] = POS[i % 10];
  return `<button type="button" class="item enfeite" data-tipo="bola" data-i="${i}" aria-label="Lembrança ${i + 1}" style="left:${pc(x, 1024)};top:${pc(y - 20, 1536)};--t:${(2.6 + (i * 7 % 10) / 6).toFixed(2)}s;--a:-${(i * 1.7 % 5).toFixed(1)}s;--d:${(y / 700).toFixed(2)}s"><span class="corpo"><span class="puxa"><img src="${vidro(i)}" alt=""><img class="mini" data-foto="${i}" alt=""></span></span></button>`; }).join('')
  + H.presentes.map((p, i) => { const [x, y] = PRES[i % 3]; return `<button type="button" class="item presente" data-tipo="presente" data-i="${i}" aria-label="Presente ${i + 1}" style="left:${pc(x, 1024)};top:${pc(y, 1536)};--d:2.2s"><span class="corpo"><span class="sombra"></span><span class="puxa"><img src="imagens/presente-${i % 3 + 1}.webp" alt=""></span></span></button>`; }).join('');

/* ---------- luzes: a corrente percorre o fio e acende as lâmpadas em grupos ---------- */
const Luzes = (() => {
  const c = $('luzes'), g = c.getContext('2d'), DUR = 1000;
  const larg = y => { const p = [[120,30],[300,150],[500,225],[700,310],[900,385],[1100,425],[1330,450]]; for (let i = 1; i < p.length; i++) if (y <= p[i][0]) { const [a, b] = p[i - 1], [d, e] = p[i]; return b + (e - b) * (y - a) / (d - a); } return 450; };
  const esp = t => { const y = 130 + 1150 * t ** .92, a = t * Math.PI * 15; return { x: 508 + larg(y) * Math.sin(a), y: y + Math.cos(a) * 26, frente: Math.cos(a) }; };
  const pts = []; let u = null;
  for (let t = 0; t < 1; t += .0004) { const p = esp(t); if (p.frente < .12) { u = null; continue; } if (!u || Math.hypot(p.x - u.x, p.y - u.y) > 46) { pts.push({ x: p.x + Math.sin(t * 9e3) * 7, y: p.y + Math.cos(t * 7e3) * 9, t, f: Math.random() * 7, v: .5 + Math.random() * 1.1, cor: pts.length % 6 === 3 ? 1 : 0, brilha: pts.length % 4 === 0 }); u = p; } }
  const sprite = cores => { const s = document.createElement('canvas'); s.width = s.height = 64; const q = s.getContext('2d'), r = q.createRadialGradient(32, 32, 0, 32, 32, 32); cores.forEach(([o, k]) => r.addColorStop(o, k)); q.fillStyle = r; q.fillRect(0, 0, 64, 64); return s; };
  const S = [sprite([[0, '#fffdf2'], [.09, '#fff0c0'], [.2, '#ffc24ea0'], [.5, '#ff9d2a2e'], [1, '#ff9d2a00']]), sprite([[0, '#fff'], [.1, '#ffe0d4'], [.22, '#ff8f7d99'], [.5, '#ff5d5d26'], [1, '#ff5d5d00']]), sprite([[0, '#ffcf6a66'], [.45, '#ffb0401f'], [1, '#ffb04000']])];
  let k = 1, t0 = 0, vivo = false, parado = false, fagulhas = [], ant = 0;
  const medir = () => { const r = Math.min(devicePixelRatio || 1, 2); c.width = c.clientWidth * r; c.height = c.clientHeight * r; k = c.width / (1024 * 1.3); };
  const ponto = (s, x, y, d, a) => { g.globalAlpha = a; g.drawImage(s, (x + 153.6) * k - d * k / 2, (y + 153.6) * k - d * k / 2, d * k, d * k); };
  function quadro(agora) {
    if (!vivo) return; requestAnimationFrame(quadro);
    const e = calmo ? 2 : (agora - t0) / DUR;
    if (corpo.dataset.estado === 'concluido' || (parado && e > 1.5)) return;
    const dt = Math.min(50, agora - ant) / 1000; ant = agora; const suave = e < 1 ? e * e * (3 - 2 * e) : 1;
    g.clearRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter';
    for (const p of pts) { const d = e >= 1 ? 1 : Math.min(1, Math.max(0, (suave - p.t) * 14)); if (!d) continue;
      const estouro = e < 1.3 ? Math.max(0, 1 - Math.abs(suave - p.t) * 12) : 0, tw = calmo ? .85 : .72 + .28 * Math.sin(agora / 1000 * p.v * 2 + p.f); ponto(S[p.cor], p.x, p.y, 62 + estouro * 70, d * tw); if (p.brilha) ponto(S[2], p.x, p.y, 210, d * tw * tw * .5); }
    if (e < 1) for (const p of pts) if (!p.ok && suave > p.t) { p.ok = 1; if (Math.random() < .5) fagulhas.push({ x: p.x, y: p.y, vx: (Math.random() - .5) * 150, vy: (Math.random() - .6) * 120, v: .9 }); }
    fagulhas = fagulhas.filter(f => (f.v -= dt * .9) > 0); for (const f of fagulhas) { f.vy += 150 * dt; f.x += f.vx * dt; f.y += f.vy * dt; ponto(S[0], f.x, f.y, 34 * f.v + 6, f.v); }
    g.globalAlpha = 1;
  }
  addEventListener('resize', () => vivo && medir());
  return { pausar(v) { parado = v; }, acender() { medir(); vivo = true; t0 = ant = performance.now(); requestAnimationFrame(quadro); } };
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

/* ---------- câmera: aproxima o cenário de um ponto; a estrela acompanha ---------- */
const camera = $('camera'), astro = $('estrela'), arv = $('arvore'), veu = $('veu'), DESCIDA = 1750, FLUIDO = 'cubic-bezier(.45,.05,.2,1)';
let cam = { s: 1, x: 0, y: 0 }, foco = null, naArvore = false, lado = 0;
const noCeu = () => ({ x: innerWidth / 2, y: innerHeight * .24, l: Math.min(innerWidth * .3, 170) });
const noTopo = () => ({ x: arv.offsetLeft + arv.offsetWidth * .4945, y: arv.offsetTop + arv.offsetHeight * .011, l: Math.max(arv.offsetWidth * .125, 44) });
const noFoco = () => ({ x: innerWidth / 2, y: innerHeight * .13, l: Math.min(innerWidth * .28, innerHeight * .15) });
const noGalho = g => ({ x: arv.offsetLeft + g.offsetLeft, y: arv.offsetTop + g.offsetTop + g.offsetHeight / 2, l: g.offsetWidth });
const pose = (p, base) => `translate3d(${(p.x - p.l / 2).toFixed(2)}px,${(p.y - p.l / 2).toFixed(2)}px,0) scale(${(p.l / base).toFixed(4)})`;
function posicionar() {
  if (corpo.dataset.estado === 'descendo') return;
  const p = naArvore ? noTopo() : noCeu(); lado = p.l; astro.style.setProperty('--lado', lado + 'px');
  astro.style.transform = pose(foco ? noFoco() : { x: cam.x + cam.s * p.x, y: cam.y + cam.s * p.y, l: cam.s * p.l }, lado);
}
function mover(p, q, s) { const borda = (v, t) => Math.min(0, Math.max(t * (1 - s), v)); cam = p ? { s, x: borda(q.x - s * p.x, innerWidth), y: borda(q.y - s * p.y, innerHeight) } : { s: 1, x: 0, y: 0 }; camera.style.transform = p ? `translate3d(${cam.x.toFixed(1)}px,${cam.y.toFixed(1)}px,0) scale(${s.toFixed(3)})` : ''; posicionar(); }
addEventListener('resize', posicionar); posicionar();

/* ---------- cenas de perto: abrir, esperar a animação e voltar ---------- */
let origem = null, saindo = false, ocupado = false, querSair = false;
const noTree = (t, i) => document.querySelector(`[data-tipo=${t}][data-i="${i}"]`);
const VOLTAR = { dlgBola: fecharBola, dlgPresente: fecharPresente, dlgEstrela: fecharEstrela };
function abrir(d) { estado('modal'); ocupado = true; querSair = false; Luzes.pausar(true); veu.classList.add('on'); d.showModal(); d.scrollTop = 0; }
function pronto(d) { ocupado = false; if (querSair) sair(d); }
function afastar() { veu.classList.remove('on'); Luzes.pausar(false); foco = null; mover(); }
async function sair(d) {
  if (saindo) return; if (ocupado) { querSair = true; return; } // termina o gesto em andamento e só então volta
  saindo = true; d.classList.add('saindo'); await VOLTAR[d.id]();
  d.close(); d.classList.remove('saindo'); limpar(); saindo = false;
  if (abertos.size === TOTAL && !jaConcluiu) { jaConcluiu = true; setTimeout(concluir, 1100); } else estado('acesa');
}
document.querySelectorAll('.dlg').forEach(d => {
  d.querySelector('.fechar').onclick = () => sair(d);
  d.addEventListener('cancel', e => { e.preventDefault(); sair(d); });
  d.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); sair(d); } });
});
// leva uma peça grande até o lugar do enfeite na árvore em repouso
function noLugar(peca, item) { const b = peca.getBoundingClientRect(), a = noGalho(item); return `translate(${(a.x - b.x - b.width / 2).toFixed(1)}px,${(a.y - b.y - b.height / 2).toFixed(1)}px) scale(${(a.l / b.width).toFixed(4)})`; }
const centro = el => { const b = el.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, l: b.width, h: b.height }; };

/* ---------- fotografia que aparece por uma abertura irregular, como gelo derretendo ---------- */
function forma(raio, ruido, f) { const p = []; for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2, q = raio * (1 + ruido * (Math.sin(a * 3 + f) * .5 + Math.sin(a * 5 - f * 2) * .35 + Math.sin(a * 11 + f * 3) * .22)); p.push(`${(50 + q * Math.cos(a)).toFixed(1)}% ${(50 + q * Math.sin(a)).toFixed(1)}%`); } return `polygon(${p.join(',')})`; }
function revelar(el, ms, delay = 0) { const f = Math.random() * 6; return anima(el, [[0, 0, 0], [.2, 8, .4], [.5, 29, .26], [.8, 47, .14], [1, 74, 0]].map(([offset, r, n]) => ({ offset, clipPath: forma(r, n, f), opacity: 1 })), ms, 'linear', delay); }
const pendula = (el, forca, ms, delay = 0) => anima(el, [-8, 6, -4, 2, 0].map((g, i) => ({ transform: `rotate(${g * forca}deg)`, offset: [.14, .38, .6, .8, 1][i] })).concat().reduce((q, k) => (q.push(k), q), [{ transform: 'rotate(0deg)', offset: 0 }]), ms, 'ease-in-out', delay);

/* ---------- lembranças ---------- */
let atual = 0, bolaEl = null, trocando = false, fila = 0;
const dBola = $('dlgBola'), textoEl = $('bolaTexto');
function novaBola(i) {
  const l = H.lembrancas[i], b = criar(`<div class="bola"><div class="pendulo"><i class="linha"></i><img class="bola-vidro" src="${vidro(i)}" alt=""><div class="bola-foto"><img alt=""></div></div></div>`, $('trilho'));
  const im = b.querySelector('.bola-foto img'); im.alt = l.titulo; fotos[i].then(s => im.src = s); return b;
}
function escrever(i) { const l = H.lembrancas[i]; $('bolaTitulo').textContent = l.titulo; $('bolaLegenda').textContent = l.legenda; $('bolaNum').textContent = `${i + 1} de ${NL}`; }
const surgeTexto = delay => [...textoEl.children].forEach((e, n) => anima(e, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], 480, 'ease-out', delay + n * 130));
async function abrirBola(i, g) {
  origem = g; atual = i; marcar('bola', i); $('trilho').replaceChildren(); escrever(i); abrir(dBola);
  bolaEl = novaBola(i); const de = noLugar(bolaEl, g), q = centro(bolaEl); g.classList.add('fora'); mover(noGalho(g), q, 2.5);
  revelar(bolaEl.querySelector('.bola-foto'), 560, 260); anima(bolaEl.querySelector('.linha'), [{ opacity: 0 }, { opacity: 1 }], 350, 'ease-out', 380);
  surgeTexto(560); pendula(bolaEl.querySelector('.pendulo'), .55, 1000, 560);
  await anima(bolaEl, [{ transform: de }, { transform: 'none' }], 680, FLUIDO).fim; seguir();
}
function seguir() { const f = fila; fila = 0; pronto(dBola); if (f && !saindo) trocar(f); }
async function trocar(passo, dx = 0) {
  if (saindo) return; if (ocupado) { fila = passo; return; } trocando = ocupado = true; // toque rápido: guarda e troca em seguida
  const velha = bolaEl, larg = Math.min(innerWidth, 900), ms = 560; atual = (atual + passo + NL) % NL; const i = atual;
  textoEl.getAnimations({ subtree: true }).forEach(a => a instanceof CSSAnimation || a.cancel()); [...textoEl.children].forEach(e => anima(e, [{ opacity: Math.max(0, 1 - Math.abs(dx) / 160) }, { opacity: 0 }], 170, 'ease-out')); textoEl.style.opacity = '';
  bolaEl = novaBola(i); velha.style.transform = '';
  anima(velha, [{ transform: `translateX(${dx}px)` }, { transform: `translateX(${-passo * larg}px)` }], ms, FLUIDO).fim.then(() => velha.remove());
  const chega = anima(bolaEl, [{ transform: `translateX(${passo * larg + dx}px)` }, { transform: 'none' }], ms, FLUIDO);
  revelar(bolaEl.querySelector('.bola-foto'), 560, 200);
  anima(velha.querySelector('.pendulo'), [{ transform: 'rotate(0deg)' }, { transform: `rotate(${-passo * 7}deg)` }], ms, 'ease-out');
  anima(bolaEl.querySelector('.pendulo'), [0, -passo * 6, passo * 6, -passo * 3.4, passo * 1.6, 0].map((a, n) => ({ transform: `rotate(${a}deg)`, offset: [0, .2, .45, .66, .84, 1][n] })), 1500, 'ease-in-out');
  origem.classList.remove('fora'); origem = noTree('bola', i); origem.classList.add('fora'); mover(noGalho(origem), centro($('trilho')), 2.5); marcar('bola', i);
  await espera(210); escrever(i); surgeTexto(190);
  await chega.fim; trocando = false; seguir();
}
async function fecharBola() { bolaEl.style.transform = ''; const para = noLugar(bolaEl, origem); anima(bolaEl.querySelector('.linha'), [{ opacity: 1 }, { opacity: 0 }], 200, 'ease-out'); await espera(90); afastar(); await anima(bolaEl, [{ transform: 'none' }, { transform: para }], 620, FLUIDO).fim; origem.classList.remove('fora'); }
$('bolaAnt').onclick = () => trocar(-1);
$('bolaProx').onclick = () => trocar(1);
dBola.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') trocar(-1); if (e.key === 'ArrowRight') trocar(1); });
{ let x0 = null, dx = 0; // arrastar com o dedo: a bola acompanha
  dBola.addEventListener('pointerdown', e => { if (e.target.closest('button') || ocupado || saindo) return; x0 = e.clientX; dx = 0; });
  dBola.addEventListener('pointermove', e => { if (x0 === null) return; dx = e.clientX - x0; if (Math.abs(dx) < 6) return; if (!dBola.hasPointerCapture(e.pointerId)) dBola.setPointerCapture(e.pointerId); bolaEl.getAnimations().forEach(a => a.cancel()); bolaEl.style.transform = `translateX(${dx}px)`; textoEl.style.opacity = Math.max(0, 1 - Math.abs(dx) / 160); });
  const solta = () => { if (x0 === null) return; x0 = null; if (Math.abs(dx) > 48) return trocar(dx < 0 ? 1 : -1, dx); if (dx) { bolaEl.style.transform = ''; textoEl.style.opacity = ''; anima(bolaEl, [{ transform: `translateX(${dx}px)` }, { transform: 'none' }], 300); } };
  dBola.addEventListener('pointerup', solta); dBola.addEventListener('pointercancel', solta); }

/* ---------- envelope em camadas ---------- */
const esc = t => { const e = document.createElement('i'); e.textContent = t; return e.innerHTML; };
const cera = '<span class="cera">' + ESTRELA5 + '</span>';
function novoEnvelope(pai, nome) {
  const e = criar(`<div class="env"><div class="env-tras"><i class="env-dentro"></i><i class="aba-dentro"></i></div><div class="env-clipe"></div><div class="env-frente"><i class="env-bolso"></i><span class="env-nome">${nome ? 'Para ' + esc(nome) : ''}</span><span class="aba-sombra"><i class="aba-fora"></i></span>${cera}</div></div>`, pai), q = s => e.querySelector(s);
  return { el: e, tras: q('.env-tras'), clipe: q('.env-clipe'), frente: q('.env-frente'), fora: q('.aba-fora'), dentro: q('.aba-dentro'), cera: q('.cera') };
}
const giro = g => `perspective(900px) rotateX(${g}deg)`;
async function abrirAba(v) {
  await anima(v.cera, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-4px) rotate(-9deg) scale(1.1)', opacity: 1, offset: .4 }, { transform: 'translateY(26px) rotate(16deg) scale(.9)', opacity: 0 }], 300, 'ease-in').fim;
  await anima(v.fora, [{ transform: giro(0) }, { transform: giro(90) }], 200, 'ease-in').fim;
  anima(v.fora, [{ opacity: 0 }, { opacity: 0 }], 1); await anima(v.dentro, [{ transform: giro(90), opacity: 1 }, { transform: giro(180), opacity: 1 }], 230, 'ease-out').fim;
}
async function fecharAba(v) {
  await anima(v.dentro, [{ transform: giro(180), opacity: 1 }, { transform: giro(90), opacity: 1 }], 170, 'ease-in').fim;
  anima(v.dentro, [{ opacity: 0 }, { opacity: 0 }], 1); await anima(v.fora, [{ transform: giro(90), opacity: 1 }, { transform: giro(0), opacity: 1 }], 200, 'ease-out').fim;
  await anima(v.cera, [{ transform: 'scale(1.7)', opacity: 0 }, { transform: 'scale(.93)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], 260, 'ease-out').fim;
}

/* ---------- presentes: caixa, envelope e bilhete ---------- */
const dPres = $('dlgPresente'), caixa = $('caixa'), fotosPres = H.presentes.map((p, i) => p.imagem ? carregar(p.imagem, `Presente ${i + 1}`) : Promise.resolve(''));
const anoNatal = (h => h.getMonth() < 6 ? h.getFullYear() - 1 : h.getFullYear())(new Date()), dois = n => String(n).padStart(2, '0');
let V = null;
function novoVale(p, i, foto) {
  return criar(`<article class="vale"><div class="vale-quadro"><div class="vale-topo" data-v>${ESTRELA5}<span>Natal de ${anoNatal}</span>${ESTRELA5}</div><h2 data-v>${esc(p.tipo)}</h2>${foto ? '<img class="vale-img" data-v alt="">' : ''}<h3 id="valeNome" data-v>${esc(p.titulo)}</h3><p data-v>${esc(p.texto)}</p><dl><div><dt>Para</dt><dd data-e>${esc(H.para)}</dd></div><div><dt>De</dt><dd data-e>${esc(H.de)}</dd></div></dl><div class="vale-pe"><span data-n>Nº ${dois(i + 1)}/${dois(H.presentes.length)}</span>${p.validade ? `<span>${esc(p.validade)}</span>` : ''}</div></div></article>`);
}
async function abrirPresente(i, g) {
  const p = H.presentes[i], n = i % 3 + 1; origem = g; estado('modal'); marcar('presente', i);
  $('caixaCorpo').src = `imagens/presente-${n}-caixa.webp`; $('caixaTampa').src = `imagens/presente-${n}-tampa.webp`;
  const foto = await fotosPres[i]; V = novoEnvelope($('lugarVale'), H.para); const vale = V.vale = novoVale(p, i, foto); if (foto) vale.querySelector('.vale-img').src = foto; V.clipe.append(vale); V.el.style.visibility = 'hidden';
  await Promise.race([Promise.all([...caixa.children, ...vale.querySelectorAll('img')].map(im => im.decode())).catch(() => {}), new Promise(r => setTimeout(r, 900))]);
  abrir(dPres); const env = V.el.getBoundingClientRect(), cx = centro(caixa), de = noLugar(caixa, g); g.classList.add('fora'); mover(noGalho(g), cx, 2);
  const k = V.k = env.width * .86 / vale.offsetWidth, alt = vale.offsetHeight;
  V.p0 = `translateY(${(env.height * .07).toFixed(1)}px) scale(${k.toFixed(4)})`; V.p1 = `translateY(${(env.height * .93 - k * alt).toFixed(1)}px) scale(${k.toFixed(4)})`; V.p2 = `translateY(${((env.height - alt) / 2 + 8).toFixed(1)}px) scale(1)`; vale.style.transform = V.p0;
  const partes = [...vale.querySelectorAll('[data-v],[data-e],[data-n]')]; partes.forEach(e => e.style.opacity = 0);
  await anima(caixa, [{ transform: de }, { transform: 'none' }], 680, FLUIDO).fim;
  // algo empurra a tampa
  anima($('caixaCorpo'), [{ transform: 'none' }, { transform: 'scale(1.03,.96) translateY(2%)', offset: .35 }, { transform: 'none' }], 320, 'ease-in-out');
  anima($('caixaTampa'), [{ transform: 'none', opacity: 1, easing: 'cubic-bezier(.15,.7,.4,1)' }, { transform: 'translate(12%,-60%) rotate(14deg)', opacity: 1, offset: .48, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: 'translate(78%,4%) rotate(38deg)', opacity: 0 }], 900, 'linear', 110);
  anima($('brilho'), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none', offset: .4 }, { opacity: 0, transform: 'scale(1.1)' }], 1700, 'ease-out', 160);
  await espera(230);
  // o envelope sai de trás da borda da caixa e vem para a frente
  const boca = cx.y - cx.h * .06, ey = env.y + env.height / 2; V.dentro0 = `translateY(${(boca + env.height * .3 - ey).toFixed(1)}px) scale(.5) rotate(-3deg)`; V.fora0 = `translateY(${(boca - env.height * .34 - ey).toFixed(1)}px) scale(.5) rotate(3deg)`;
  $('lugarVale').style.zIndex = 1; V.el.style.visibility = ''; await anima(V.el, [{ transform: V.dentro0 }, { transform: V.fora0 }], 260, 'cubic-bezier(.3,.6,.5,1)').fim;
  $('lugarVale').style.zIndex = 3; anima(caixa, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(8%) scale(.94)', opacity: 0 }], 520, 'ease-in', 260);
  await anima(V.el, [{ transform: V.fora0 }, { transform: 'none' }], 460).fim; await espera(180);
  await abrirAba(V);
  await anima(vale, [{ transform: V.p0 }, { transform: V.p1 }], 560, 'cubic-bezier(.4,0,.3,1)').fim;
  V.clipe.classList.add('livre');
  [V.tras, V.frente].forEach(e => anima(e, [{ transform: 'none' }, { transform: 'translateY(100vh)' }], 620, 'cubic-bezier(.5,0,.8,.6)')); const cresce = anima(vale, [{ transform: V.p1 }, { transform: V.p2 }], 560, FLUIDO);
  let t = 120; partes.forEach(e => { if (e.dataset.e !== undefined) { anima(e, [{ opacity: 1, clipPath: 'inset(-20% 100% -20% 0)' }, { opacity: 1, clipPath: 'inset(-20% -5% -20% 0)' }], 480, 'ease-in-out', t); t += 430; } else { anima(e, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 380, 'ease-out', t); t += 95; } });
  await cresce.fim; await espera(500); pronto(dPres);
}
async function fecharPresente() {
  const vale = V.vale; [V.tras, V.frente].forEach(e => anima(e, [{ transform: 'translateY(100vh)' }, { transform: 'none' }], 460, 'cubic-bezier(.2,.6,.3,1)'));
  await anima(vale, [{ transform: V.p2 }, { transform: V.p1 }], 460, FLUIDO).fim; V.clipe.classList.remove('livre');
  await anima(vale, [{ transform: V.p1 }, { transform: V.p0 }], 400, 'cubic-bezier(.5,0,.4,1)').fim; await fecharAba(V);
  anima(caixa, [{ transform: 'translateY(8%) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380, 'ease-out');
  await anima(V.el, [{ transform: 'none' }, { transform: V.fora0 }], 420, FLUIDO).fim; $('lugarVale').style.zIndex = 1;
  await anima(V.el, [{ transform: V.fora0 }, { transform: V.dentro0 }], 230, 'ease-in').fim; V.el.style.visibility = 'hidden';
  await anima($('caixaTampa'), [{ transform: 'translate(10%,-70%) rotate(12deg)', opacity: 0 }, { transform: 'translate(3%,-22%) rotate(4deg)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], 330, 'ease-in').fim;
  caixa.getAnimations().forEach(a => a.cancel()); const para = noLugar(caixa, origem); afastar(); await anima(caixa, [{ transform: 'none' }, { transform: para }], 620, FLUIDO).fim;
  origem.classList.remove('fora'); V.el.remove(); V = null;
}

/* ---------- estrela: tempo juntos ---------- */
const inicio = new Date(H.inicio), dEst = $('dlgEstrela'), correio = $('correio'), rolo = $('rolo');
function decorrido() {
  const a = new Date(); if (isNaN(inicio) || inicio > a) return null;
  let m = (a.getFullYear() - inicio.getFullYear()) * 12 + a.getMonth() - inicio.getMonth();
  const mais = q => { const d = new Date(inicio); d.setDate(1); d.setMonth(d.getMonth() + q); d.setDate(Math.min(inicio.getDate(), new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return d; };
  if (mais(m) > a) m--; const s = Math.floor((a - mais(m)) / 1000);
  return { datas: [[Math.floor(m / 12), 'Ano', 'Anos'], [m % 12, 'Mês', 'Meses'], [Math.floor(s / 86400), 'Dia', 'Dias']], hora: [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map(dois).join(':') };
}
function contar(el, alvo, ms, delay) { if (calmo) { el.textContent = alvo; return; } el.textContent = 0; const t0 = performance.now() + delay, passo = t => { const e = Math.min(1, Math.max(0, (t - t0) / ms)); el.textContent = Math.round(alvo * (1 - (1 - e) ** 3)); if (e < 1 && dEst.open) requestAnimationFrame(passo); else contando--; }; contando++; requestAnimationFrame(passo); }
let relogio, contando = 0;
function tempo() { const d = decorrido(); if (!d) { $('contador').textContent = 'Confira a data de início em historia.js'; $('relogio').textContent = ''; return; } $('relogio').textContent = d.hora; if (!contando) d.datas.forEach(([n, u, p], i) => { const c = $('contador').children[i]; if (c) { c.firstChild.textContent = n; c.lastChild.textContent = n === 1 ? u : p; } }); }

/* ---------- carta: entrega, abertura e leitura ---------- */
const LUVA = `<defs><radialGradient id="lv" cx=".38" cy=".25" r=".9"><stop offset="0" stop-color="#e64a55"/><stop offset=".5" stop-color="#c01f30"/><stop offset="1" stop-color="#7d0d1d"/></radialGradient><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d83341"/><stop offset=".45" stop-color="#b01a2b"/><stop offset="1" stop-color="#6f0a18"/></linearGradient><radialGradient id="pl" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#f1ece6"/><stop offset="1" stop-color="#c9bdb2"/></radialGradient></defs>`;
const pelos = Array.from({ length: 15 }, (_, i) => `<circle cx="${(158 + (i % 3) * 13 + Math.sin(i * 9) * 3).toFixed(1)}" cy="${(38 + Math.floor(i / 3) * 27 + (i % 2) * 6).toFixed(1)}" r="${17 + i % 4}" fill="url(#pl)"/>`).join('');
const maoTras = `<svg class="mao" viewBox="0 0 240 200" aria-hidden="true">${LUVA}<g transform="rotate(30 100 100)"><path d="M180 40H620V160H180z" fill="url(#mg)"/><path d="M168 48C120 34 62 42 34 66 10 88 12 128 40 143c34 17 88 12 128 6z" fill="url(#lv)"/><path d="M44 78c18-14 46-20 74-20" fill="none" stroke="#ff8d8d66" stroke-width="7" stroke-linecap="round"/>${pelos}</g></svg>`;
const maoFrente = `<svg class="mao frente-m" viewBox="0 0 240 200" aria-hidden="true"><g transform="rotate(30 100 100)"><path d="M150 62C126 44 98 26 72 24 50 23 42 42 58 54c18 12 38 20 54 36 12 12 34 8 40-6z" fill="url(#lv)"/><path d="M66 34c14 0 30 8 44 17" fill="none" stroke="#ff9b9b80" stroke-width="6" stroke-linecap="round"/></g></svg>`;
function novaPostal() {
  return criar(`<button type="button" class="postal" id="abrirCarta" aria-label="Abrir a carta"><span class="rem">de ${esc(H.de)}</span><svg class="carimbo" viewBox="0 0 120 60" aria-hidden="true" fill="none" stroke="#40302b" stroke-width="1.6"><circle cx="32" cy="30" r="24"/><circle cx="32" cy="30" r="17"/><path d="M58 18q8-6 16 0t16 0 16 0 14 0M58 27q8-6 16 0t16 0 16 0 14 0M58 36q8-6 16 0t16 0 16 0 14 0M58 45q8-6 16 0t16 0 16 0 14 0"/><text x="32" y="29" font-size="9" text-anchor="middle" fill="#40302b" stroke="none">25 DEZ</text><text x="32" y="39" font-size="8.500" text-anchor="middle" fill="#40302b" stroke="none">${anoNatal}</text></svg><svg class="selo" viewBox="0 0 48 58" aria-hidden="true"><path d="M0 0H48V58H0z" fill="#fffdf6" stroke="#fffdf6" stroke-width="3" stroke-dasharray="3.200 3"/><path d="M4 4H44V54H4z" fill="#1f5a3c"/><path d="M24 12l9 13h-5l8 11h-6l8 10H10l8-10h-6l8-11h-5z" fill="#fff8ec"/><path d="M24 6l1.700 3.600 4 .4-3 2.700.9 3.900-3.600-2-3.600 2 .9-3.900-3-2.700 4-.4z" fill="#ffcf5c"/></svg><img class="galho" src="imagens/ramo.webp" alt=""><span class="dest">Para ${esc(H.para)}</span><i class="fita h"></i><i class="fita v"></i><img class="laco e" src="imagens/laco.webp" alt=""><img class="laco d" src="imagens/laco.webp" alt=""></button>`.replace('8.500', '8.5'));
}
let C = null;
async function abrirEstrela() {
  marcar('estrela'); $('tempo').classList.remove('apaga'); astro.classList.remove('apaga'); rolo.hidden = true; correio.replaceChildren(); $('aviso').textContent = `${H.de} deixou uma carta para você.`;
  const d = decorrido(); $('desde').textContent = d ? `Desde ${inicio.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}.` : ''; $('contador').innerHTML = d ? d.datas.map(([n, u, p]) => `<div><b>0</b><span>${n === 1 ? u : p}</span></div>`).join('') : '';
  astro.classList.add('foco'); foco = true; const p = noTopo(), q = noFoco(); abrir(dEst); mover(p, q, Math.min(q.l / p.l, 2.6));
  if (d) d.datas.forEach(([n], i) => contar($('contador').children[i].firstChild, n, 950 + i * 160, 620 + i * 60)); tempo(); clearInterval(relogio); relogio = setInterval(tempo, 1000);
  // o carteiro
  const carteiro = criar('<div class="carteiro"></div>', correio); C = novoEnvelope(carteiro, ''); C.el.insertAdjacentHTML('afterbegin', maoTras); C.postal = novaPostal(); C.el.append(C.postal); C.el.insertAdjacentHTML('beforeend', maoFrente);
  C.maos = [...C.el.querySelectorAll('.mao')]; C.camadas = [C.tras, C.clipe, C.frente]; C.camadas.forEach(e => e.style.visibility = 'hidden'); C.postal.onclick = abrirCarta; C.postal.inert = true;
  anima(carteiro, [{ transform: 'translate(95vw,46vh) rotate(16deg)' }, { transform: 'translate(95vw,46vh) rotate(16deg)' }], 1);
  await espera(1750); if (!dEst.open) return;
  await anima(carteiro, [{ transform: 'translate(95vw,46vh) rotate(16deg)' }, { transform: 'translate(52vw,14vh) rotate(9deg)', offset: .4 }, { transform: 'translate(15vw,-1vh) rotate(-3deg)', offset: .75 }, { transform: 'none' }], 800, 'cubic-bezier(.3,.1,.3,1)').fim;
  await espera(220); anima(C.postal, [{ transform: 'none' }, { transform: 'translateY(4px) rotate(-1.2deg)', offset: .4 }, { transform: 'none' }], 420, 'ease-in-out');
  C.maos.forEach(m => anima(m, [{ transform: 'none' }, { transform: 'translate(12%,10%) rotate(5deg)', offset: .25 }, { transform: 'translate(80vw,60vh) rotate(16deg)' }], 700, 'cubic-bezier(.5,0,.8,.7)'));
  C.postal.inert = false; pronto(dEst);
}
const tinta = new IntersectionObserver(l => l.forEach(({ isIntersecting: v, target: e }) => { if (!v) return; tinta.unobserve(e); e.classList.add('vista');
  if (e.classList.contains('polaroid')) { const g = e.dataset.giro, at = +e.dataset.atraso; anima(e, [{ opacity: 0, transform: `scale(.86) rotate(${g}deg)` }, { opacity: 1, transform: `scale(1.03) rotate(${-g * .25}deg)`, offset: .7 }, { opacity: 1, transform: 'none' }], 620, 'ease-out', at); }
  if (e.classList.contains('assina')) { anima(e.querySelector('.pena'), [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 1100, 'cubic-bezier(.4,.1,.6,1)', 200); anima(e.querySelector('.amor'), [{ strokeDashoffset: 1.02, fill: '#b01f3300' }, { strokeDashoffset: 0, fill: '#b01f3300', offset: .7 }, { strokeDashoffset: 0, fill: '#b01f33' }], 600, 'ease-in-out', 1300); }
  if (e.classList.contains('cera')) anima(e, [{ opacity: 0, transform: 'scale(1.3) rotate(-14deg)' }, { opacity: 1, transform: 'scale(.95) rotate(7deg)', offset: .6 }, { opacity: 1, transform: 'scale(1) rotate(5deg)' }], 420, 'cubic-bezier(.5,0,.6,1)', 700); }), { threshold: .3 });
async function montarCarta() {
  const fs = await Promise.all(fotosCarta), el = (t, x, k) => { const e = document.createElement(t); if (x) e.textContent = x; if (k) e.className = k; return e; };
  const c = criar(`<article class="carta"><header class="carta-topo"><img class="ramo" src="imagens/ramo.webp" alt=""><img class="no" src="imagens/laco.webp" alt=""><time>${new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}</time></header></article>`); c.append(el('h2', H.carta.titulo));
  const polar = (i, g, at = 0) => { const f = el('figure', '', 'polaroid'), im = el('img'); im.src = fs[i]; im.alt = ''; f.dataset.giro = g; f.dataset.atraso = at; f.append(im, el('figcaption', H.carta.fotos[i].legenda)); return f; };
  const ps = H.carta.texto.trim().split(/\n\s*\n/), meio = Math.max(1, Math.round(ps.length / 3)), dupla = Math.max(meio + 1, Math.round(ps.length * .7));
  const par = () => { if (fs.length < 2) return; const d = el('div', '', 'par'); d.append(polar(1, -7)); if (fs[2]) d.append(polar(2, 7, 170)); c.append(d); }; let fez = 0;
  ps.forEach((p, i) => { c.append(el('p', p, 'tinta')); if (i + 1 === meio && fs.length) c.append(polar(0, -7)); if (i + 1 === dupla) { par(); fez = 1; } }); if (!fez) par();
  // assinatura: um traço de caneta percorre o nome e vai descobrindo as letras
  await document.fonts.load('64px Parisienne', H.de).catch(() => {}); const m = document.createElement('canvas').getContext('2d'); m.font = '64px Parisienne'; const w = m.measureText(H.de).width + 22; let z = 'M-6 70'; for (let x = 0; x < w; x += 11) z += `L${(x + 13).toFixed(0)} 4L${(x + 5).toFixed(0)} 88`;
  c.append(criar(`<svg class="assina" viewBox="0 0 ${(w + 46).toFixed(0)} 92" role="img" aria-label="${esc(H.de)}"><mask id="pena" maskUnits="userSpaceOnUse" x="-20" y="-20" width="${(w + 60).toFixed(0)}" height="140"><path class="pena" pathLength="1" d="${z}"/></mask><text x="8" y="62" mask="url(#pena)">${esc(H.de)}</text><path class="amor" pathLength="1" transform="translate(${(w + 6).toFixed(0)} 30) rotate(8)" d="M15 28C-4 14 3 1 10 3c3 1 5 4 5 7 0-3 3-6 6-7 7-1 13 12-6 25z"/></svg>`), criar(cera));
  rolo.replaceChildren(c, criar('<button type="button" class="botao guardar">Guardar a carta</button>')); rolo.lastChild.onclick = () => sair(dEst); return c;
}
async function abrirCarta() {
  if (ocupado || saindo) return; ocupado = true; C.postal.inert = true; const carta = await montarCarta(), v = C, a = v.el.getBoundingClientRect(), h = innerHeight;
  // 1. o barbante se desfaz e o fundo perde força
  $('tempo').classList.add('apaga'); astro.classList.add('apaga'); const sobe = `translateY(${(h * .56 - a.y - a.height / 2).toFixed(1)}px)`; anima(v.el, [{ transform: 'none' }, { transform: sobe }], 700, FLUIDO);
  const q = s => v.postal.querySelector(s); [['.laco.e', -1], ['.laco.d', 1]].forEach(([s, l]) => anima(q(s), [{ transform: 'none', opacity: 1 }, { transform: `translate(${l * 16}%,6%) rotate(${l * 10}deg)`, opacity: 1, offset: .4 }, { transform: `translate(${l * 95}%,55%) rotate(${l * 38}deg)`, opacity: 0 }], 520, 'ease-in'));
  anima(q('.fita.h'), [{ transform: 'none' }, { transform: 'scaleX(0)' }], 330, 'ease-in', 250); await anima(q('.fita.v'), [{ transform: 'none' }, { transform: 'scaleY(0)' }], 330, 'ease-in', 250).fim;
  // 2. vira de costas
  const gy = g => `perspective(900px) rotateY(${g}deg)`; await anima(v.postal, [{ transform: gy(0) }, { transform: gy(90) }], 240, 'ease-in').fim; v.postal.style.visibility = 'hidden'; v.camadas.forEach(e => e.style.visibility = '');
  const folha = criar('<div class="folha"><img src="imagens/ramo.webp" alt=""></div>', v.clipe); await Promise.all([v.tras, v.frente, v.clipe].map(e => anima(e, [{ transform: gy(-90) }, { transform: gy(0) }], 260, 'ease-out').fim)); [v.tras, v.frente, v.clipe].forEach(e => e.getAnimations().forEach(x => x.cancel()));
  await abrirAba(v); // 3. a aba
  await anima(folha, [{ transform: 'none' }, { transform: 'translateY(-78%)' }], 440, 'cubic-bezier(.4,0,.4,1)').fim; // 4. a folha
  // 5. cresce até virar a carta
  const f = folha.getBoundingClientRect(); rolo.hidden = false; rolo.scrollTop = 0; const b = carta.getBoundingClientRect(), botao = rolo.lastChild; anima(botao, [{ opacity: 0 }, { opacity: 1 }], 400, 'ease-out', 500);
  [v.tras, v.frente].forEach(e => anima(e, [{ transform: 'none' }, { transform: 'translateY(95vh)' }], 560, 'cubic-bezier(.5,0,.8,.6)')); anima(folha, [{ opacity: 1 }, { opacity: 0 }], 160, 'ease-in', 60);
  const cresce = anima(carta, [{ transform: `translate(${(f.x + f.width / 2 - b.x - b.width / 2).toFixed(1)}px,${(f.y - b.y).toFixed(1)}px) scale(${(f.width / b.width).toFixed(3)})`, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'none', opacity: 1 }], 620, FLUIDO); await cresce.fim; cresce.cancel();
  carta.querySelectorAll('.tinta,.polaroid,.assina,.cera').forEach(e => tinta.observe(e)); rolo.focus({ preventScroll: true }); pronto(dEst);
}
async function fecharEstrela() {
  clearInterval(relogio); tinta.disconnect(); if (!rolo.hidden) await anima(rolo, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(40px) scale(.96)' }], 420, 'ease-in').fim; else if (C) anima(C.el, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(60px)' }], 300, 'ease-in');
  astro.classList.remove('apaga'); afastar(); await espera(680); astro.classList.remove('foco'); rolo.hidden = true; rolo.replaceChildren(); correio.replaceChildren(); C = null;
}

/* ---------- toques na árvore ---------- */
function tocar(g) {
  const t = g.dataset.tipo, i = +g.dataset.i;
  if (corpo.dataset.estado === 'introducao') { if (t === 'estrela') descer(); return; }
  if (corpo.dataset.estado !== 'acesa' || saindo) return;
  if (t === 'bola') abrirBola(i, g); else if (t === 'presente') abrirPresente(i, g); else abrirEstrela();
}
$('itens').addEventListener('click', e => { const g = e.target.closest('.item'); if (g) tocar(g); });
astro.addEventListener('click', () => tocar(astro));

/* ---------- da abertura à árvore montada: tudo espera o toque ---------- */
const suave = t => t * t * t * (t * (6 * t - 15) + 10), lim = t => Math.min(1, Math.max(0, t));
function trajeto() { // desce rumo ao centro, diminui e sobe até onde a ponta da árvore vai nascer
  const a = noCeu(), b = noTopo(), q = [];
  for (let i = 0; i <= 60; i++) { const t = i / 60, m = suave(lim((t - .06) / .9)), d = Math.sin(Math.PI * lim(t / .97) ** .8) ** 2; q.push({ transform: pose({ x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m + innerHeight * .12 * d, l: a.l + (b.l - a.l) * m }, lado) }); }
  return astro.animate(q, { duration: calmo ? 1 : 1550, easing: 'linear', fill: 'forwards' });
}
const prontas = [...document.querySelectorAll('.mundo img,.pinheiro,.item img:not(.mini)')].map(im => im.decode().catch(() => {}));
for (const n of [1, 2, 3]) for (const q of ['caixa', 'tampa']) new Image().src = `imagens/presente-${n}-${q}.webp`;
for (const f of [`imagens/laco.webp`, `imagens/ramo.webp`, `imagens/papel.webp`]) new Image().src = f;
const FAIXAS = 8;
$('faixas').innerHTML = Array.from({ length: FAIXAS }, (_, k) => { const b = 100 - k * 100 / FAIXAS, t = b - 100 / FAIXAS, m = `linear-gradient(#0000 ${t - 3}%,#000 ${t + 2}%,#000 ${b + 5}%,#0000 ${b + 9}%)`; return `<img src="imagens/arvore-apagada.webp" alt="" style="transform-origin:50% ${b}%;-webkit-mask:${m};mask:${m}">`; }).join('');
async function crescer() { // grupos de galhos nascem da base para a ponta
  await Promise.all([...$('faixas').children].map((f, k) => anima(f, [{ transform: 'translateY(5%) scale(.3,.25)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'scale(1.05,1.03)', opacity: 1, offset: .72 }, { transform: 'none', opacity: 1 }], 400, 'ease-out', k * 68).fim));
  corpo.classList.add('crescida'); $('faixas').remove(); await anima(arv, [{ transform: 'scale(.98)' }, { transform: 'scale(1.015)', offset: .5 }, { transform: 'none' }], 380, 'ease-in-out').fim;
}
async function descer() {
  estado('descendo'); Som.iniciar();
  await Promise.all([espera(400), Promise.race([Promise.all([...prontas, ...[...$('faixas').children].map(f => f.decode().catch(() => {}))]), new Promise(r => setTimeout(r, 6000))])]);
  corpo.classList.add('desceu'); Neve.descida(); const voo = trajeto(); await espera(950); const cresce = crescer(); await voo.finished.catch(() => {});
  naArvore = true; estado('montando'); posicionar(); voo.cancel(); await cresce;
  corpo.classList.add('lit'); Luzes.acender(); astro.querySelector('.astro-flutua').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.45)', offset: .3 }, { transform: 'scale(1)' }], { duration: calmo ? 1 : 900, easing: 'ease-in-out' });
  await espera(1000); const bolas = [...document.querySelectorAll('.enfeite')], pres = [...document.querySelectorAll('.presente')]; let ult;
  bolas.forEach((b, n) => { const c = b.firstChild; b.classList.add('posta'); // pendura e balança
    anima(c, [0, .8, 1.12, .96, 1].map((s, k) => ({ transform: `translateY(${[-26, -10, 4, -1, 0][k]}%) scale(${s})`, opacity: [0, .8, 1, 1, 1][k] })), 420, 'ease-out', n * 85).fim.then(() => { if (!calmo) pendula(c, 1, 1200); }); });
  await espera(720);
  pres.forEach((g, n) => { g.classList.add('posta'); const [som, cx] = g.firstChild.children; anima(som, [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'none' }], 450, 'ease-in', n * 120);
    anima(g.firstChild, [{ opacity: 0 }, { opacity: 1 }], 200, 'ease-out', n * 120); ult = anima(cx, [{ transform: 'translateY(35px) scale(.8)' }, { transform: 'translateY(-5px) scale(1.04)', offset: .65 }, { transform: 'none' }], 450, 'ease-out', n * 120); });
  await ult.fim; await Promise.all([...bolas].map((b, n) => { b.classList.add('revelada'); return revelar(b.querySelector('.mini'), 520, 100 + n * 70).fim; }));
  await espera(150); limpar(); corpo.classList.add('montada'); arv.inert = false; astro.setAttribute('aria-label', 'Estrela: nosso tempo juntos e a carta'); estado('acesa');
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
