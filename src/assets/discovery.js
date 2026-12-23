(() => {
  const one = selector => document.querySelector(selector);
  const normalize = text => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const matches = (query, text) => normalize(query).split(' ').every(word => normalize(text).includes(word));
  const header = one('.masthead');
  let last = scrollY;
  addEventListener('scroll', () => {
    if (Math.abs(scrollY - last) < 8) return;
    header.classList.toggle('away', scrollY > header.offsetHeight && scrollY > last && !one('.primary-nav.is-open'));
    last = scrollY;
  }, { passive: true });

  const theme = one('#theme');
  const root = document.documentElement;
  function showTheme() {
    theme.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
    theme.title = root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  }
  showTheme();
  theme.onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('dispatch-theme', root.dataset.theme); } catch {}
    showTheme();
  };

  const panel = one('#search-panel');
  const field = panel.querySelector('input');
  const results = [...panel.querySelectorAll('.matches a')];
  one('#find').onclick = () => {
    panel.showModal();
    field.select();
  };
  field.oninput = () => {
    let count = 0;
    for (const result of results) {
      result.hidden = !matches(field.value, result.textContent + ' ' + result.dataset.terms);
      if (!result.hidden) count++;
    }
    panel.querySelector('p').textContent = count ? count + (count === 1 ? ' result' : ' results') : 'No matches. Try another title or name.';
  };
  field.oninput();
  field.onkeydown = e => {
    if (e.key === 'Enter') results.find(r => !r.hidden)?.click();
  };

  const copy = one('#copy-link');
  if (copy) copy.onclick = async () => {
    const url = one('link[rel=canonical]').href;
    try { await navigator.clipboard.writeText(url); copy.textContent = 'Copied ✓'; }
    catch { window.prompt('Copy this link', url); }
  };

  const track = one('.browse .home-writing-grid');
  if (track) {
    const cards = [...track.children];
    const [prev, next] = document.querySelectorAll('.browse-tools button');
    function dimensions() {
      const step = cards[0].offsetWidth + parseFloat(getComputedStyle(track).columnGap);
      const size = Math.round((track.clientWidth + parseFloat(getComputedStyle(track).columnGap)) / step);
      return { step, size, first: Math.round(track.scrollLeft / step) };
    }
    function position() {
      const {first, size} = dimensions();
      one('.browse output').textContent = (first + 1) + (size > 1 ? '–' + Math.min(first + size, cards.length) : '') + ' / ' + cards.length;
      prev.disabled = first === 0;
      next.disabled = first + size >= cards.length;
    }
    function move(direction) {
      const {first, size, step} = dimensions();
      track.scrollTo({left: (first + direction * size) * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    }
    prev.onclick = () => move(-1);
    next.onclick = () => move(1);
    track.onkeydown = e => {
      if (['ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault();
        move(e.key === 'ArrowRight' ? 1 : -1);
      }
    };
    track.onscroll = position;
    addEventListener('resize', position);
    position();
  }

  const grid = one('#reviews');
  if (!grid) return;
  const cards = [...grid.children];
  const query = one('.filters input');
  const order = one('#order');
  const filters = [...document.querySelectorAll('.filters [data-key]')];
  const surprise = one('#surprise');
  for (const filter of filters) {
    const key = filter.dataset.key;
    const values = [...new Set(cards.flatMap(card => card.dataset[key].split('|')))].filter(Boolean);
    values.sort((a,b) => ['year','rating'].includes(key) ? b-a : a.localeCompare(b));
    const summary = filter.querySelector('summary');
    const defaultLabel = summary.textContent;
    const choices = filter.querySelector('.choices');
    const selected = new URLSearchParams(location.search).getAll(key);
    for (const value of values) {
      const label = document.createElement('label');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.value = value;
      box.checked = selected.includes(value);
      label.append(box, value + (key === 'rating' ? ' ★' : ''));
      choices.append(label);
    }
    filter.refresh = () => {
      const checked = [...choices.querySelectorAll(':checked')];
      filter.selected = checked.map(box => box.value);
      summary.textContent = checked.length === 0 ? defaultLabel :
        checked.length === 1 ? checked[0].parentElement.textContent :
        choices.getAttribute('aria-label') + ' (' + checked.length + ')';
      filter.classList.toggle('active', checked.length > 0);
    };
    filter.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        filter.open = false;
        summary.focus();
      }
    });
    filter.addEventListener('focusout', e => {
      if (e.relatedTarget && !filter.contains(e.relatedTarget)) filter.open = false;
    });
  }
  document.addEventListener('click', e => {
    for (const f of filters) if (!f.contains(e.target)) f.open = false;
  });
  function update() {
    for (const f of filters) f.refresh();
    const sorted = cards.slice();
    if (order.selectedIndex === 1) sorted.sort((a,b) => b.dataset.rating - a.dataset.rating);
    if (order.selectedIndex === 2) sorted.sort((a,b) => a.dataset.film.localeCompare(b.dataset.film));
    let count = 0;
    for (const card of sorted) {
      card.hidden = !matches(query.value, card.textContent + ' ' + card.dataset.director) ||
        filters.some(f => f.selected.length && !card.dataset[f.dataset.key].split('|').some(v => f.selected.includes(v)));
      if (!card.hidden) count++;
    }
    grid.replaceChildren(...sorted);
    one('.results output').textContent = count ? count + (count === 1 ? ' piece' : ' pieces') : 'No matches. Try Reset.';
    surprise.disabled = !count;
    const url = new URL(location.href);
    for (const f of filters) {
      url.searchParams.delete(f.dataset.key);
      for (const value of f.selected) url.searchParams.append(f.dataset.key, value);
    }
    history.replaceState(null, '', url);
  }
  query.oninput = update;
  for (const el of [...filters, order]) el.onchange = update;
  one('#reset').onclick = () => {
    query.value = '';
    order.selectedIndex = 0;
    for (const box of document.querySelectorAll('.choices input')) box.checked = false;
    update();
  };
  one('#view').onclick = e => {
    const list = grid.classList.toggle('list');
    e.target.textContent = list ? 'Grid view' : 'List view';
    e.target.setAttribute('aria-pressed', String(list));
  };
  surprise.onclick = () => {
    const visible = cards.filter(card => !card.hidden);
    visible[Math.floor(Math.random() * visible.length)].querySelector('h2 a').click();
  };
  update();
})();
