'use strict';

// The site also works without JavaScript. The intro is shown only when motion is allowed.
const intro = document.getElementById('intro');
const stone = document.getElementById('stone');
const pickaxe = document.getElementById('pickaxe');
const fragments = document.getElementById('fragments');
const skip = document.getElementById('intro-skip');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const timers = [];

function later(callback, delay) { timers.push(window.setTimeout(callback, delay)); }
function closeIntro() {
  timers.forEach(clearTimeout);
  intro.hidden = true;
  document.body.classList.remove('intro-active');
}
function strike(number) {
  pickaxe.classList.remove('swing');
  void pickaxe.offsetWidth; // Restart the swing for each strike.
  pickaxe.classList.add('swing');
  later(() => {
    intro.classList.add(`hit-${number}`);
    stone.classList.remove('impact');
    void stone.offsetWidth;
    stone.classList.add('impact');
  }, 350);
}
function makeFragments() {
  const colors = ['#626964', '#707a72', '#525a54', '#858f86', '#59625a'];
  for (let i = 0; i < 25; i++) {
    const piece = document.createElement('span');
    const col = i % 5;
    const row = Math.floor(i / 5);
    const angle = Math.atan2(row - 2, col - 2);
    const distance = 110 + (i % 4) * 32;
    piece.className = 'fragment';
    piece.style.setProperty('--left', `${col * 24}px`);
    piece.style.setProperty('--top', `${row * 24}px`);
    piece.style.setProperty('--size', '24px');
    piece.style.setProperty('--color', colors[(i * 3 + row) % colors.length]);
    piece.style.setProperty('--x', `${Math.round(Math.cos(angle) * distance)}px`);
    piece.style.setProperty('--y', `${Math.round(Math.sin(angle) * distance + 35)}px`);
    piece.style.setProperty('--r', `${(i % 2 ? 1 : -1) * (100 + i * 9)}deg`);
    fragments.append(piece);
  }
}
if (!reducedMotion.matches) {
  makeFragments();
  intro.hidden = false;
  document.body.classList.add('intro-active');
  later(() => strike(1), 350);
  later(() => strike(2), 1050);
  later(() => strike(3), 1750);
  later(() => intro.classList.add('explode'), 2650);
  later(closeIntro, 3700);
}
skip.addEventListener('click', closeIntro);
reducedMotion.addEventListener('change', event => { if (event.matches) closeIntro(); });

// Replace each href="#" in index.html with the real Discord or YouTube link.
const toast = document.getElementById('toast');
let toastTimer;
document.querySelectorAll('[data-placeholder]').forEach(link => {
  link.addEventListener('click', event => {
    if (link.getAttribute('href') !== '#') return;
    event.preventDefault();
    toast.textContent = 'Link coming soon. Stay tuned!';
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
  });
});
document.getElementById('year').textContent = new Date().getFullYear();

// A tiny website-only mining game. It does not award items on the server.
const mineBlock = document.getElementById('mine-block');
const minedCount = document.getElementById('mined-count');
const blockName = document.getElementById('block-name');
const hitMeter = document.querySelector('.hit-meter');
const gameMessage = document.getElementById('game-message');
const gameParticles = document.getElementById('game-particles');
const ores = [
  {name: 'Stone block', color: '#a8b6a6'},
  {name: 'Iron ore', color: '#d3aa88'},
  {name: 'Copper ore', color: '#dd9861'},
  {name: 'Gold ore', color: '#f3d75e'},
  {name: 'Diamond ore', color: '#69e1d4'}
];
let hits = 0, breaking = false, currentOre = 0, total = 0;
const discoveries = new Set();
const badges = document.querySelectorAll('.ore-badge');
try {
  const saved = JSON.parse(localStorage.getItem('mayhem-discoveries') || '[]');
  if (Array.isArray(saved)) saved.filter(i => Number.isInteger(i) && i >= 0 && i < ores.length).forEach(i => discoveries.add(i));
} catch {}
function drawCollection() {
  document.getElementById('discovery-count').textContent = `${discoveries.size} / ${ores.length}`;
  badges.forEach((badge, i) => {
    const found = discoveries.has(i);
    badge.classList.toggle('is-found', found);
    badge.setAttribute('aria-label', `${ores[i].name}: ${found ? 'discovered' : 'not discovered'}`);
  });
}
try {
  const saved = Number(localStorage.getItem('mayhem-mined'));
  if (Number.isSafeInteger(saved) && saved > 0) total = saved;
} catch {}
function drawMine() {
  minedCount.textContent = String(total);
  blockName.textContent = ores[currentOre].name;
  mineBlock.style.setProperty('--ore-color', ores[currentOre].color);
  mineBlock.classList.toggle('hit-one', hits === 1);
  mineBlock.classList.toggle('hit-two', hits === 2);
  hitMeter.querySelectorAll('i').forEach((item, i) => item.classList.toggle('active', i < hits));
  hitMeter.setAttribute('aria-label', `Block progress: ${hits} of 3 hits`);
  mineBlock.setAttribute('aria-label', `Mine ${ores[currentOre].name}. ${3 - hits} hits remaining.`);
}
function scatterOre(color) {
  if (reducedMotion.matches) return;
  for (let i = 0; i < 12; i++) {
    const piece = document.createElement('i');
    const angle = i * Math.PI * 2 / 12;
    const distance = 80 + (i % 3) * 20;
    piece.className = 'game-particle';
    piece.style.setProperty('--px', `${Math.round(Math.cos(angle) * distance)}px`);
    piece.style.setProperty('--py', `${Math.round(Math.sin(angle) * distance)}px`);
    piece.style.setProperty('--particle-color', i % 2 ? color : '#829080');
    gameParticles.append(piece);
    setTimeout(() => piece.remove(), 700);
  }
}
mineBlock.addEventListener('click', () => {
  if (breaking) return;
  hits++;
  if (hits < 3) {
    drawMine();
    gameMessage.textContent = `${3 - hits} hits remaining.`;
    return;
  }
  breaking = true;
  total++;
  discoveries.add(currentOre);
  try { localStorage.setItem('mayhem-mined', String(total)); localStorage.setItem('mayhem-discoveries', JSON.stringify([...discoveries])); } catch {}
  drawCollection();
  minedCount.textContent = String(total);
  gameMessage.textContent = `${ores[currentOre].name} mined! Total: ${total}.`;
  scatterOre(ores[currentOre].color);
  mineBlock.classList.add('breaking');
  setTimeout(() => {
    hits = 0;
    currentOre = (currentOre + 1) % ores.length;
    mineBlock.classList.remove('breaking');
    breaking = false;
    drawMine();
  }, reducedMotion.matches ? 0 : 380);
});
document.getElementById('reset-game').addEventListener('click', () => {
  total = 0;
  discoveries.clear();
  try { localStorage.removeItem('mayhem-mined'); localStorage.removeItem('mayhem-discoveries'); } catch {}
  drawMine();
  drawCollection();
  gameMessage.textContent = 'Mining progress reset.';
});
drawMine();
drawCollection();

// Appearance affects this page only, not the Minecraft server.
const themeButtons = document.querySelectorAll('.theme-button');
function setTheme(theme) {
  if (!['forest', 'twilight', 'ember'].includes(theme)) theme = 'forest';
  document.documentElement.dataset.theme = theme;
  themeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.theme === theme)));
  try { localStorage.setItem('mayhem-theme', theme); } catch {}
}
let savedTheme = 'forest';
try { savedTheme = localStorage.getItem('mayhem-theme') || 'forest'; } catch {}
setTheme(savedTheme);
themeButtons.forEach(button => button.addEventListener('click', () => setTheme(button.dataset.theme)));

// Image tilt is disabled when reduced motion is requested.
const heroArt = document.getElementById('hero-art');
const heroFrame = heroArt.querySelector('.art-frame');
heroArt.addEventListener('pointermove', event => {
  if (reducedMotion.matches || event.pointerType !== 'mouse') return;
  const bounds = heroArt.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - .5;
  const y = (event.clientY - bounds.top) / bounds.height - .5;
  heroFrame.style.setProperty('--tilt-x', `${(-y * 7).toFixed(2)}deg`);
  heroFrame.style.setProperty('--tilt-y', `${(x * 7).toFixed(2)}deg`);
});
heroArt.addEventListener('pointerleave', () => {
  heroFrame.style.setProperty('--tilt-x', '0deg');
  heroFrame.style.setProperty('--tilt-y', '0deg');
});
const scrollProgress = document.getElementById('scroll-progress');
function updateScrollProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  scrollProgress.style.width = `${max > 0 ? Math.min(100, window.scrollY / max * 100) : 0}%`;
}
window.addEventListener('scroll', updateScrollProgress, {passive: true});
window.addEventListener('resize', updateScrollProgress);
updateScrollProgress();
