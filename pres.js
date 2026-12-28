/* Presentations: leque com o scroll, prévia no mouse e visor em tela cheia */
(() => {
  const area = document.querySelector('.pres');
  if (!area) return;
  const view = document.querySelector('.pres-view');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const slide = view.querySelector('img'), title = view.querySelector('b'), count = view.querySelector('.pres-bot span');
  const src = (deck, i) => (window.PRES_SRC || (n => 'presentations/' + n + '.webp'))(deck.dataset.deck + '-' + String(i + 1).padStart(2, '0'));
  const cards = [...area.querySelectorAll('.pres-card')];
  let deck = null, at = 0, total = 0;
  const show = i => {
    at = (i + total) % total;
    slide.src = src(deck, at);
    slide.alt = title.textContent + ', slide ' + (at + 1) + ' of ' + total;
    count.textContent = (at + 1) + ' / ' + total;
    for (const n of [at + 1, at + 2]) new Image().src = src(deck, n % total);
  };
  for (const card of cards) {
    const n = +card.dataset.slides, flip = card.querySelector('.vira');
    card.addEventListener('click', () => {
      deck = card; total = n;
      title.textContent = card.querySelector('b').textContent;
      show(0); view.showModal(); document.documentElement.style.overflow = 'hidden';
    });
    let timer = 0, k = 0;
    const turn = () => {
      k = k % (n - 1) + 1;
      const next = new Image();
      next.onload = () => { if (timer) { flip.src = next.src; flip.classList.add('on'); } };
      next.src = src(card, k);
    };
    card.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || calm) return; k = 0; timer = setInterval(turn, 1100); });
    card.addEventListener('pointerleave', () => { clearInterval(timer); timer = 0; flip.classList.remove('on'); });
  }
  const [close, prev, next] = view.querySelectorAll('button');
  close.onclick = () => view.close();
  prev.onclick = () => show(at - 1);
  next.onclick = () => show(at + 1);
  view.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  view.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
  let x = null;
  const stage = view.querySelector('.pres-tela');
  stage.addEventListener('pointerdown', e => { x = e.clientX; });
  stage.addEventListener('pointerup', e => {
    if (x === null) return;
    const d = e.clientX - x; x = null;
    if (Math.abs(d) > 40) show(at + (d < 0 ? 1 : -1));
    else if (e.target === slide) { const r = slide.getBoundingClientRect(); show(at + (e.clientX < r.left + r.width / 3 ? -1 : 1)); }
  });
  if (calm) return;
  (function fan() {
    requestAnimationFrame(fan);
    const box = area.getBoundingClientRect(), h = innerHeight;
    if (box.top > h || box.bottom < 0) return;
    for (const card of cards) {
      const r = card.getBoundingClientRect(), p = Math.min(1, Math.max(0, (h - r.top) / (h * .62)));
      card.style.setProperty('--o', (1 - (1 - p) ** 3).toFixed(3));
    }
  })();
})();
