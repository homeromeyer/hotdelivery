/* Presentations: leque com o scroll, prévia no mouse e leitura vertical contínua */
(() => {
  const area = document.querySelector('.pres');
  if (!area) return;
  const view = document.querySelector('.pres-view'), roll = view.querySelector('.pres-rola'), sheet = view.querySelector('.pres-folha');
  const title = view.querySelector('.pres-top b'), bar = view.querySelector('.pres-top em'), next = view.querySelector('.pres-prox');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const src = window.PRES_SRC || (n => '/portfolio/presentations/' + n + '.webp');
  const cards = [...area.querySelectorAll('.pres-card')];
  let now = 0;
  // Largura múltipla de 32: cada página fica com altura inteira e as emendas não abrem fresta
  const fit = () => {
    const w = roll.clientWidth, room = w > 760 ? Math.min(1440, w * .86) : w;
    sheet.style.width = Math.floor(room / 32) * 32 + 'px';
  };
  const open = i => {
    now = i;
    const card = cards[i], after = cards[(i + 1) % cards.length], pairs = (card.dataset.pairs || '').split(',');
    title.textContent = card.querySelector('b').textContent;
    next.querySelector('span').textContent = 'Next: ' + after.querySelector('b').textContent;
    sheet.replaceChildren(...Array.from({ length: +card.dataset.files }, (_, k) => {
      const img = new Image(), pair = pairs[0] && k + 1 >= +pairs[0] && k + 1 <= +pairs[1];
      img.width = pair ? 2560 : 1600; img.height = pair ? 720 : 900;
      img.alt = title.textContent + ', part ' + (k + 1);
      img.loading = k < 3 ? 'eager' : 'lazy';
      img.src = src(card.dataset.deck + '-' + String(k + 1).padStart(2, '0'));
      return img;
    }));
    if (!view.open) { view.showModal(); document.documentElement.style.overflow = 'hidden'; }
    else if (!calm) sheet.animate([{ opacity: 0, transform: 'translateY(16vh)' }, { opacity: 1, transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
    fit(); roll.scrollTop = 0; bar.style.transform = 'scaleX(0)'; roll.focus({ preventScroll: true });
  };
  roll.addEventListener('scroll', () => { bar.style.transform = 'scaleX(' + Math.min(1, roll.scrollTop / Math.max(1, sheet.offsetTop + sheet.offsetHeight - roll.clientHeight)) + ')'; }, { passive: true });
  addEventListener('resize', () => { if (view.open) fit(); });
  next.onclick = () => open((now + 1) % cards.length);
  view.querySelector('.pres-fecha').onclick = () => view.close();
  roll.addEventListener('click', e => { if (e.target === roll) view.close(); });
  view.addEventListener('close', () => { document.documentElement.style.overflow = ''; sheet.replaceChildren(); });
  cards.forEach((card, i) => {
    card.addEventListener('click', () => open(i));
    const strip = card.querySelector('.fita');
    let ready = null;
    card.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse' || calm) return;
      if (!ready) {
        const list = [2, 3, 4, 5, 6].map(k => { const img = new Image(860, 484); img.alt = ''; img.src = src(card.dataset.deck + '-s' + k); strip.append(img); return img.decode().catch(() => {}); });
        ready = Promise.all(list);
      }
      ready.then(() => { if (card.matches(':hover')) card.classList.add('anda'); });
    });
    card.addEventListener('pointerleave', () => card.classList.remove('anda'));
  });
  if (calm) return;
  (function fan() {
    requestAnimationFrame(fan);
    if (view.open) return;
    const box = area.getBoundingClientRect(), h = innerHeight;
    if (box.top > h || box.bottom < 0) return;
    for (const card of cards) {
      const r = card.getBoundingClientRect(), p = Math.min(1, Math.max(0, (h - r.top) / (h * .62)));
      card.style.setProperty('--o', (1 - (1 - p) ** 3).toFixed(3));
    }
  })();
})();
