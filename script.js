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
  later(() => intro.classList.add('explode'), 2240);
  later(closeIntro, 3250);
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
