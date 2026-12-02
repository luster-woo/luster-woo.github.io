// 이윤우 포트폴리오 — 화면 효과(라이브러리 없음)
(() => {
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)').matches;

  /* 라이트/다크 전환 — 고른 값은 이 브라우저에 기억 */
  const themeBtn = document.querySelector('.theme');
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const syncBtn = () => themeBtn && themeBtn.setAttribute('aria-pressed', String(isDark()));
  syncBtn();
  themeBtn && themeBtn.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    syncBtn();
  });

  /* 모바일 메뉴 */
  const menu = document.querySelector('.menu'), mnav = document.getElementById('mnav');
  menu && menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open)); mnav.hidden = !open; menu.textContent = open ? '닫기' : '메뉴';
  });
  mnav && mnav.addEventListener('click', e => { if (e.target.closest('a')) { mnav.hidden = true; menu.setAttribute('aria-expanded', 'false'); menu.textContent = '메뉴'; } });

  /* 위쪽 막대: 스크롤하면 아래 선 */
  const nav = document.querySelector('.nav');
  const onScroll = () => nav && nav.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* 글자 뒤섞기(scramble) — 영문 라벨·제목이 무작위 글자에서 제자리로 */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_-+=*#';
  const scramble = (el, dur = 900) => {
    if (!motion || el.dataset.busy) return;
    const text = el.dataset.text || (el.dataset.text = el.textContent);
    el.dataset.busy = '1';
    const start = performance.now();
    const tick = now => {
      const t = Math.min(1, (now - start) / dur);
      const fixed = Math.floor(text.length * t);
      let out = '';
      for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (i < fixed || c === ' ' || c === '·' || /[가-힣]/.test(c)) out += c;
        else out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (t < 1) requestAnimationFrame(tick); else { el.textContent = text; delete el.dataset.busy; }
    };
    requestAnimationFrame(tick);
  };
  document.querySelectorAll('[data-scramble]').forEach(el => {
    el.setAttribute('aria-label', el.textContent);
    scramble(el, 1100);
  });
  document.querySelectorAll('.pcard').forEach(card => {
    const t = card.querySelector('[data-scramble-hover]');
    if (t) { t.setAttribute('aria-label', t.textContent); card.addEventListener('pointerenter', () => scramble(t, 520)); }
  });

  /* 스크롤 등장 */
  if (motion && 'IntersectionObserver' in window) {
    const sel = '.sec-head,.sec-note,.about-card,.skill-group,.pcard,.sub-head,.timeline li,.certs li,.contact h2,.contact-cta,.dsec,.prose>*,.topics li,.pager';
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('shown'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    const groups = new Map();
    document.querySelectorAll(sel).forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight * 0.95) return;
      const p = el.parentElement, n = groups.get(p) || 0; groups.set(p, n + 1);
      if (el.matches('.about-card,.pcard,.certs li,.skill-group')) el.style.setProperty('--d', (n % 4) * 0.07 + 's');
      el.classList.add('rv'); io.observe(el);
    });
  }

  /* 타임라인: 스크롤한 만큼 선이 채워지고 지난 점이 켜진다 */
  const tl = document.querySelector('.timeline');
  if (tl) {
    const fillEl = tl.querySelector('.tl-fill'), items = [...tl.querySelectorAll('li')];
    const upd = () => {
      const r = tl.getBoundingClientRect(), mid = innerHeight * 0.6;
      const p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
      fillEl.style.setProperty('--p', p.toFixed(3));
      items.forEach(li => li.classList.toggle('on', li.getBoundingClientRect().top + 8 < mid));
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }

  /* 지금 보는 구역을 메뉴·목차에 표시 */
  const mark = (links) => {
    const targets = links.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
    if (!targets.length) return;
    const upd = () => {
      let cur = null;
      targets.forEach(t => { if (t.getBoundingClientRect().top < innerHeight * 0.3) cur = t.id; });
      links.forEach(a => a.toggleAttribute('aria-current', a.hash.slice(1) === cur));
    };
    addEventListener('scroll', upd, { passive: true }); upd();
  };
  if (document.body.dataset.page === 'home') mark([...document.querySelectorAll('.nav-links a')]);
  mark([...document.querySelectorAll('.toc a')]);

  /* 메일 주소 복사 */
  document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const label = b.querySelector('span'), old = label.textContent;
    try { await navigator.clipboard.writeText(b.dataset.copy); label.textContent = '복사했습니다'; }
    catch (e) { label.textContent = b.dataset.copy; }
    b.classList.add('done');
    setTimeout(() => { label.textContent = old; b.classList.remove('done'); }, 1800);
  }));
})();
