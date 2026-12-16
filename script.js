const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');
menuButton.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open'); menuButton.setAttribute('aria-expanded', 'false');
}));

// Scroll reveal
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// Small typewriter loop
const typeTarget = document.getElementById('typewriter');
const phrases = ['digital experiences.', 'thoughtful interfaces.', 'ideas into reality.'];
let phraseIndex = 0, charIndex = 0, deleting = false;
function typeLoop() {
  const phrase = phrases[phraseIndex];
  typeTarget.textContent = phrase.slice(0, charIndex);
  if (!deleting && charIndex < phrase.length) { charIndex++; setTimeout(typeLoop, 75); }
  else if (deleting && charIndex > 0) { charIndex--; setTimeout(typeLoop, 35); }
  else { deleting = !deleting; if (!deleting) phraseIndex = (phraseIndex + 1) % phrases.length; setTimeout(typeLoop, deleting ? 1300 : 350); }
}
typeLoop();

// Pointer glow + gentle avatar parallax
const glow = document.querySelector('.cursor-glow');
const avatar = document.querySelector('.avatar-core');
window.addEventListener('pointermove', e => {
  glow.style.left = `${e.clientX}px`; glow.style.top = `${e.clientY}px`;
  if (window.innerWidth > 650) {
    const x = (e.clientX / window.innerWidth - .5) * 10;
    const y = (e.clientY / window.innerHeight - .5) * -8;
    avatar.style.transform = `translate(${x}px, ${y}px) rotateY(${x}deg)`;
  }
});

// Lightweight ambient particles
const canvas = document.getElementById('particles');
const ctx = canvas.getContext('2d');
let particles = [];
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
  canvas.style.width = `${innerWidth}px`; canvas.style.height = `${innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  particles = Array.from({ length: Math.min(65, Math.floor(innerWidth / 18)) }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight,
    r: Math.random() * 1.4 + .3, speed: Math.random() * .22 + .06, alpha: Math.random() * .5 + .12
  }));
}
function drawParticles() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  particles.forEach(p => {
    p.y -= p.speed; if (p.y < -4) { p.y = innerHeight + 4; p.x = Math.random() * innerWidth; }
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 55, 78, ${p.alpha})`; ctx.fill();
  });
  requestAnimationFrame(drawParticles);
}
resizeCanvas(); drawParticles(); window.addEventListener('resize', resizeCanvas);

// Contact form: compose an email without needing a backend service
const form = document.getElementById('contactForm');
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const subject = encodeURIComponent(`Portfolio message from ${data.get('name')}`);
  const body = encodeURIComponent(`Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`);
  window.location.href = `mailto:anugrahakoottummel@gmail.com?subject=${subject}&body=${body}`;
  document.getElementById('formHint').textContent = 'Your email app should open with the message prepared. Your message is addressed to your email.';
});


// Mini game: catch the neon spark in 20 seconds.
const gameArena = document.getElementById('gameArena');
const sparkTarget = document.getElementById('sparkTarget');
const gameStart = document.getElementById('gameStart');
const gameScoreEl = document.getElementById('gameScore');
const gameTimeEl = document.getElementById('gameTime');
const gameBestEl = document.getElementById('gameBest');
const gameMessage = document.getElementById('gameMessage');
const gameHint = document.getElementById('gameHint');
let gameScore = 0;
let gameTime = 20;
let gameTimer = null;
let gameRunning = false;
let gameBest = 0;
try { gameBest = Number(localStorage.getItem('anugrahaNeonBest') || 0); } catch (_) {}
gameBestEl.textContent = String(gameBest).padStart(2, '0');

function moveSpark() {
  const pad = 28;
  const x = pad + Math.random() * Math.max(1, gameArena.clientWidth - pad * 2);
  const y = pad + Math.random() * Math.max(1, gameArena.clientHeight - pad * 2);
  sparkTarget.style.left = `${x}px`;
  sparkTarget.style.top = `${y}px`;
}
function endGame() {
  gameRunning = false;
  clearInterval(gameTimer);
  sparkTarget.hidden = true;
  gameHint.hidden = false;
  gameHint.textContent = 'ROUND COMPLETE';
  gameStart.innerHTML = 'Play again <span>↻</span>';
  gameMessage.textContent = `Time! You caught ${gameScore} spark${gameScore === 1 ? '' : 's'}. ${gameScore >= 15 ? 'Amazing reflexes!' : 'Want to beat your score?'}`;
  if (gameScore > gameBest) {
    gameBest = gameScore;
    gameBestEl.textContent = String(gameBest).padStart(2, '0');
    try { localStorage.setItem('anugrahaNeonBest', String(gameBest)); } catch (_) {}
  }
}
function startGame() {
  clearInterval(gameTimer);
  gameScore = 0;
  gameTime = 20;
  gameRunning = true;
  gameScoreEl.textContent = '00';
  gameTimeEl.textContent = '20';
  gameMessage.textContent = 'Go! Tap the glowing spark as fast as you can.';
  gameHint.hidden = true;
  sparkTarget.hidden = false;
  gameStart.innerHTML = 'Playing… <span>✦</span>';
  moveSpark();
  gameTimer = setInterval(() => {
    gameTime -= 1;
    gameTimeEl.textContent = String(gameTime);
    if (gameTime <= 0) endGame();
  }, 1000);
}
sparkTarget.addEventListener('click', () => {
  if (!gameRunning) return;
  gameScore += 1;
  gameScoreEl.textContent = String(gameScore).padStart(2, '0');
  gameMessage.textContent = gameScore % 5 === 0 ? 'Combo! Keep going!' : 'Nice catch! Find the next spark.';
  moveSpark();
});
gameStart.addEventListener('click', startGame);
