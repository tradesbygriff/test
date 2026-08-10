(() => {
  'use strict';

  const dashboardView = document.getElementById('dashboard-view');
  const learnView = document.getElementById('learn-view');
  const learnButton = document.getElementById('learn-button');
  const returnButton = document.getElementById('return-button');
  const learnFeed = document.getElementById('learn-feed');

  const tradeModal = document.getElementById('trade-modal');
  const logTradeButton = document.getElementById('log-trade-button');
  const closeModalButton = document.getElementById('close-modal-button');
  const tradeForm = document.getElementById('trade-form');
  const tradeDate = document.getElementById('trade-date');
  const toast = document.getElementById('toast');

  const STORAGE_KEY = 'ascent.icc.trades.v1';

  function setView(target) {
    const showingLearn = target === learnView;
    dashboardView.classList.toggle('hidden', showingLearn);
    learnView.classList.toggle('hidden', !showingLearn);
    dashboardView.setAttribute('aria-hidden', String(showingLearn));
    learnView.setAttribute('aria-hidden', String(!showingLearn));

    if (showingLearn) {
      requestAnimationFrame(() => learnFeed.focus({ preventScroll: true }));
    }
  }

  learnButton.addEventListener('click', () => setView(learnView));
  returnButton.addEventListener('click', () => setView(dashboardView));

  function formatLocalDate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function setDefaultDate() {
    tradeDate.value = formatLocalDate();
  }

  function openTradeModal() {
    setDefaultDate();
    tradeModal.classList.add('open');
    tradeModal.setAttribute('aria-hidden', 'false');
    window.setTimeout(() => {
      const first = tradeForm.querySelector('select, input, textarea');
      if (first) first.focus({ preventScroll: true });
    }, 320);
  }

  function closeTradeModal() {
    tradeModal.classList.remove('open');
    tradeModal.setAttribute('aria-hidden', 'true');
    logTradeButton.focus({ preventScroll: true });
  }

  logTradeButton.addEventListener('click', openTradeModal);
  closeModalButton.addEventListener('click', closeTradeModal);

  tradeModal.addEventListener('click', (event) => {
    if (event.target === tradeModal) closeTradeModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && tradeModal.classList.contains('open')) {
      closeTradeModal();
    }
  });

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 1900);
  }

  tradeForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const data = Object.fromEntries(new FormData(tradeForm).entries());
    const savedTrades = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

    savedTrades.push({
      id: (window.crypto && typeof window.crypto.randomUUID === 'function')
        ? window.crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      direction: data.direction,
      rr: data.rr,
      outcome: data.outcome,
      date: data.date,
      indication: data.indication,
      correction: data.correction,
      continuation: data.continuation,
      tp: data.tp,
      sl: data.sl,
      savedAt: new Date().toISOString()
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedTrades));
    tradeForm.reset();
    setDefaultDate();
    closeTradeModal();
    showToast('Trade saved');
  });

  function renderCalendar() {
    const grid = document.getElementById('calendar-grid');
    const year = 2026;
    const monthIndex = 7; // August
    const firstDay = new Date(year, monthIndex, 1).getDay();
    const totalDays = new Date(year, monthIndex + 1, 0).getDate();
    const totalCells = 42;
    const today = new Date();
    const isCurrentMonth = today.getFullYear() === year && today.getMonth() === monthIndex;

    const frag = document.createDocumentFragment();

    for (let cell = 0; cell < totalCells; cell += 1) {
      const day = cell - firstDay + 1;
      const el = document.createElement('div');

      if (day < 1 || day > totalDays) {
        el.className = 'day-cell empty';
        el.setAttribute('aria-hidden', 'true');
      } else {
        el.className = 'day-cell';
        if (isCurrentMonth && today.getDate() === day) {
          el.classList.add('current');
        }

        const number = document.createElement('span');
        number.className = 'day-number';
        number.textContent = String(day);
        el.appendChild(number);

        if (day === 1) {
          const pnl = document.createElement('span');
          pnl.className = 'day-pnl positive';
          pnl.textContent = '+$111';

          const trades = document.createElement('span');
          trades.className = 'day-trades';
          trades.textContent = '1 TRADE';

          el.append(pnl, trades);
          el.setAttribute('aria-label', 'August 1, plus 111 dollars, 1 trade');
        } else {
          el.setAttribute('aria-label', `August ${day}`);
        }
      }
      frag.appendChild(el);
    }

    grid.replaceChildren(frag);
  }

  function initParticles() {
    const canvas = document.getElementById('void-particles');
    const ctx = canvas.getContext('2d', { alpha: true });
    const count = 100;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];

    function makeParticle(randomY = true) {
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -8,
        radius: 0.55 + Math.random() * 1.65,
        opacity: 0.12 + Math.random() * 0.58,
        speed: 0.1 + Math.random() * 0.3,
        drift: (Math.random() - 0.5) * 0.12,
        phase: Math.random() * Math.PI * 2
      };
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = Array.from({ length: count }, () => makeParticle(true));
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.phase += 0.006;
        p.y += p.speed;
        p.x += p.drift + Math.sin(p.phase) * 0.025;

        if (p.y > height + 10) {
          Object.assign(p, makeParticle(false));
        }
        if (p.x < -10) p.x = width + 8;
        if (p.x > width + 10) p.x = -8;

        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${p.opacity})`;
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    requestAnimationFrame(draw);
  }

  renderCalendar();
  setDefaultDate();
  initParticles();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
