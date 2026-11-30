(() => {
  'use strict';
  const D = window.TS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const page = document.body.dataset.page;
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
  const load = k => { try { return localStorage.getItem(k); } catch (_) { return null; } };

  const CAT = { Wearables: 'w', Audio: 'a', 'Smart Home': 's', Essays: 'e', Interviews: 'i' };
  const fmt = d => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const who = k => D.authors[k][0];
  const art = id => D.articles.find(a => a.id === id);
  const prod = id => D.products.find(p => p.id === id);
  const issueLine = `Issue ${D.issue.n} · ${D.issue.season}`;

  /* ---------- Shell: utility bar, header, newsletter, footer ---------- */
  const links = [['home', 'index.html', 'Home'], ['magazine', 'magazine.html', 'Magazine'], ['guides', 'guides.html', 'Reviews'], ['', '#newsletter', 'Newsletter']];
  const header = $('#siteHeader');
  header.insertAdjacentHTML('beforebegin', `<div class="util"><div class="wrap"><span>${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}<span class="hs"> · ${issueLine}</span></span><a href="#newsletter">Subscribe</a></div></div>`);
  header.innerHTML = `<div class="wrap bar">
    <a class="brand" href="index.html" aria-label="TrendSphere home">TrendSphere</a>
    <nav id="nav" class="nav" aria-label="Main">${links.map(([p, h, t]) => `<a href="${h}"${p === page ? ' class="active" aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
    <div class="tools">
      <button id="themeBtn" class="icon-btn" aria-label="Switch to dark theme"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg></button>
      <button id="menuBtn" class="icon-btn burger" aria-expanded="false" aria-controls="nav" aria-label="Open menu"><span></span><span></span><span></span></button>
    </div></div>`;

  $('#nlSlot').innerHTML = `<section class="wrap sec" id="newsletter"><div class="news">
    <h2>The week’s best, in your inbox.</h2>
    <p>One considered email every Friday: new reviews, price drops worth acting on, and the story we are still thinking about.</p>
    <form id="nl" class="nl-form" novalidate><label class="sr" for="email">Email address</label>
      <input id="email" type="email" placeholder="you@example.com" autocomplete="email" required>
      <button class="btn btn-accent" type="submit">Subscribe</button></form>
    <p class="msg" id="nlMsg" role="status" aria-live="polite"></p></div></section>`;

  $('#siteFooter').innerHTML = `<div class="wrap foot-grid">
    <div><a class="brand" href="index.html">TrendSphere</a><p>Independent technology journalism. Reviews, essays and interviews, written slowly.</p></div>
    <div><h3>Read</h3><a href="index.html">Home</a><a href="magazine.html">The Magazine</a><a href="guides.html">Reviews</a></div>
    <div><h3>Sections</h3><a href="magazine.html">Wearables</a><a href="magazine.html">Audio</a><a href="magazine.html">Smart Home</a></div>
    <div><h3>About</h3><a href="#newsletter">Newsletter</a><a href="guides.html">How we test</a><a href="#top">Back to top</a></div></div>
    <p class="wrap copy">&copy; ${new Date().getFullYear()} TrendSphere Media. ${issueLine}.</p>`;

  document.body.insertAdjacentHTML('beforeend', '<div class="modal" id="modal" aria-hidden="true"><div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="mTitle" tabindex="-1"></div></div>');

  /* ---------- Theme and menu ---------- */
  const themeBtn = $('#themeBtn');
  const setTheme = t => {
    root.dataset.theme = t;
    themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    save('ts-theme', t);
  };
  setTheme(load('ts-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  themeBtn.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));
  const menuBtn = $('#menuBtn'), nav = $('#nav');
  const setMenu = o => {
    nav.classList.toggle('open', o);
    menuBtn.setAttribute('aria-expanded', String(o));
    menuBtn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

  /* ---------- Art: flat editorial plates ---------- */
  const plates = [
    '<circle class="s1" cx="150" cy="150" r="92"/><path class="s2" d="M230 300a130 130 0 0 1 170-130V300z"/><circle class="s3" cx="312" cy="68" r="24"/>',
    '<rect class="s1" x="40" y="36" width="150" height="228" rx="75"/><rect class="s2" x="212" y="92" width="148" height="172"/><circle class="s3" cx="286" cy="58" r="28"/>',
    '<path class="s1" d="M0 300V170a160 160 0 0 1 320 0v130z"/><circle class="s2" cx="322" cy="84" r="56"/><rect class="s3" x="56" y="58" width="96" height="12"/>',
    '<circle class="s2" cx="112" cy="112" r="72"/><circle class="s1" cx="200" cy="176" r="72"/><circle class="s3" cx="290" cy="112" r="72" opacity=".92"/>',
    '<path class="s1" d="M0 0h270L0 300z"/><circle class="s2" cx="292" cy="196" r="82"/><path class="s3" d="M320 0h80v80z"/>'
  ];
  const plate = i => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${plates[i % plates.length]}</svg>`;
  const pics = {
    watch: '<circle class="s1" cx="200" cy="150" r="112"/><rect class="s2" x="176" y="14" width="48" height="272" rx="16"/><rect class="s3" x="146" y="82" width="108" height="136" rx="36"/><rect class="s2" x="158" y="94" width="84" height="112" rx="26"/><path class="st" d="M176 152l11-22 9 14 10-20 10 28"/>',
    buds: '<circle class="s1" cx="200" cy="150" r="112"/><rect class="s3" x="122" y="64" width="46" height="150" rx="23"/><circle class="s2" cx="145" cy="92" r="30"/><rect class="s3" x="232" y="64" width="46" height="150" rx="23"/><circle class="s2" cx="255" cy="92" r="30"/>',
    lamp: '<circle class="s1" cx="200" cy="150" r="112"/><ellipse class="s2" cx="170" cy="252" rx="62" ry="12"/><path class="st" d="M170 250V150l56-60" style="stroke:var(--s2);stroke-width:9"/><rect class="s3" x="206" y="46" width="84" height="54" rx="14" transform="rotate(38 248 73)"/>',
    speaker: '<circle class="s1" cx="200" cy="150" r="112"/><rect class="s3" x="140" y="40" width="120" height="212" rx="48"/><circle class="s2" cx="200" cy="96" r="22"/><circle class="s2" cx="200" cy="184" r="38"/><circle class="s1" cx="200" cy="184" r="18"/>'
  };
  const pic = s => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${pics[s]}</svg>`;

  /* ---------- Reveal ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    setTimeout(() => e.target.style.setProperty('--d', '0ms'), 1400);
  }), { threshold: .1 }) : null;
  const watch = r => $$('.reveal:not(.in)', r).forEach(el => io ? io.observe(el) : el.classList.add('in'));
  const put = (sel, html) => { const el = $(sel); if (el) { el.innerHTML = html; watch(el); } return el; };

  /* ---------- Components ---------- */
  const byline = a => `By ${who(a.a)} · ${fmt(a.date)} · ${a.min} min read`;
  const story = (a, i, big) => {
    const n = D.articles.indexOf(a);
    return `<article class="story reveal cat-${CAT[a.cat]}${big ? ' big' : ''}" style="--d:${i * 80}ms">
      <a class="plate" href="#story-${a.id}" data-read="${a.id}" tabindex="-1" aria-hidden="true">${plate(n)}</a>
      <p class="kick">${a.cat}</p><h3><a href="#story-${a.id}" data-read="${a.id}">${a.t}</a></h3>
      <p class="dek">${a.d}</p><p class="by">${byline(a)}</p></article>`;
  };
  const pcard = (p, i) => `<article class="story reveal cat-${CAT[p.cat]}" style="--d:${i * 80}ms">
      <div class="plate">${pic(p.s)}<span class="badge" aria-label="Score ${p.score} out of 10">${p.score}</span></div>
      <p class="kick">${p.cat} review</p><h3>${p.name}</h3><p class="dek">${p.tag}</p>
      <ul class="hl">${p.bullets.map(b => `<li>${b}</li>`).join('')}</ul>
      <p class="by">${p.price} · Reviewed by ${who(p.a)}</p>
      <button class="link" data-spec="${p.id}">Read the full review</button></article>`;

  /* Home */
  if (page === 'home') {
    const lead = D.articles[0];
    put('#lead', `<div class="txt reveal cat-${CAT[lead.cat]}"><p class="kick">${lead.cat} · Cover story</p>
      <h2><a href="#story-${lead.id}" data-read="${lead.id}">${lead.t}</a></h2><p class="dek">${lead.d}</p>
      <p class="by">${byline(lead)}</p><a class="btn btn-ink" href="#story-${lead.id}" data-read="${lead.id}">Read the story</a></div>
      <a class="plate reveal cat-${CAT[lead.cat]}" href="#story-${lead.id}" data-read="${lead.id}" tabindex="-1" aria-hidden="true">${plate(0)}</a>`);
    put('#latest', ['s2', 's3', 's6'].map((id, i) => story(art(id), i)).join(''));
    put('#toc', D.articles.map(a => `<li><b>${a.pg}</b><div><a href="#story-${a.id}" data-read="${a.id}">${a.t}</a><small>${a.cat} · ${who(a.a)}</small></div></li>`).join(''));
    put('#features', ['s4', 's5'].map((id, i) => story(art(id), i)).join(''));
    put('#mostread', D.hot.map((id, i) => `<li><b>${i + 1}</b><div><a href="#story-${id}" data-read="${id}">${art(id).t}</a><p class="by">${art(id).cat} · ${art(id).min} min read</p></div></li>`).join(''));
    put('#picks', [...D.products].sort((a, b) => b.score - a.score).map(p => `<li><b>${p.score}</b><div><p class="kick">${p.cat}</p><h3><button class="tlink" data-spec="${p.id}">${p.name}</button></h3><p class="dek">${p.tag}</p></div><span class="price">${p.price}</span></li>`).join(''));
    put('#team', Object.values(D.authors).map(([n, r]) => `<li class="reveal"><i aria-hidden="true">${n.split(' ').map(w => w[0]).join('')}</i><b>${n}</b><span>${r}</span></li>`).join(''));
    const tag = $('#issueTag'); if (tag) tag.textContent = issueLine;
    const il = $('#issueLine'); if (il) il.textContent = issueLine;
    const mast = $('#masthead');
    if (mast && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => document.body.classList.toggle('past-mast', !e.isIntersecting)).observe(mast);
  }

  /* Magazine */
  const feed = $('#feed');
  if (feed) {
    let cat = 'All', q = '';
    const tabs = $('#tabs');
    tabs.innerHTML = ['All', ...D.cats].map((c, i) => `<button class="tab" data-cat="${c}" aria-pressed="${i === 0}">${c}</button>`).join('');
    const draw = () => {
      const list = D.articles.filter(a => (cat === 'All' || a.cat === cat) && (a.t + a.d + a.cat + who(a.a)).toLowerCase().includes(q));
      put('#feed', list.map((a, i) => story(a, i, i === 0 && cat === 'All' && !q)).join(''));
      $('#count').textContent = `${list.length} ${list.length === 1 ? 'story' : 'stories'}`;
      $('#empty').hidden = list.length > 0;
    };
    tabs.addEventListener('click', e => {
      const t = e.target.closest('.tab'); if (!t) return;
      cat = t.dataset.cat;
      $$('.tab', tabs).forEach(b => b.setAttribute('aria-pressed', String(b === t)));
      draw();
    });
    $('#q').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); draw(); });
    draw();
  }

  /* Reviews */
  if ($('#products')) {
    put('#products', D.products.map(pcard).join(''));
    const top = Math.max(...D.products.map(p => p.score)), low = Math.min(...D.products.map(p => parseInt(p.price.slice(1))));
    const row = (l, f, hi) => `<tr><th scope="row">${l}</th>${D.products.map(p => `<td${hi && hi(p) ? ' class="best"' : ''}>${f(p)}</td>`).join('')}</tr>`;
    put('#compare', `<table><caption class="sr">Product comparison</caption><thead><tr><th><span class="sr">Feature</span></th>${D.products.map(p => `<th scope="col">${p.name}</th>`).join('')}</tr></thead><tbody>
      ${row('Category', p => p.cat)}${row('Score', p => p.score + ' / 10', p => p.score === top)}${row('Price', p => p.price, p => parseInt(p.price.slice(1)) === low)}${row('Best for', p => p.fit)}${row('Reviewed by', p => who(p.a))}</tbody></table>`);
  }

  /* ---------- Modals ---------- */
  const modal = $('#modal'), sheet = $('#sheet');
  let last = null;
  const closeIcon = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const openModal = (html, trigger, hash) => {
    if (trigger) last = trigger;
    sheet.innerHTML = `<button class="close icon-btn" data-close aria-label="Close">${closeIcon}</button>` + html;
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock');
    sheet.scrollTop = 0; sheet.focus();
    if (hash) history.replaceState(null, '', hash);
  };
  const closeModal = () => {
    modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock');
    if (location.hash.startsWith('#story-')) history.replaceState(null, '', location.pathname + location.search);
    if (last) last.focus();
  };
  const readerHTML = a => {
    const n = D.articles.indexOf(a);
    const rel = [...D.articles.filter(x => x !== a && x.cat === a.cat), ...D.articles.filter(x => x !== a && x.cat !== a.cat)].slice(0, 2);
    const p = a.b.map(t => `<p>${t}</p>`);
    return `<div class="rd cat-${CAT[a.cat]}"><div class="plate">${plate(n)}</div>
      <p class="kick">${a.cat}</p><h2 id="mTitle">${a.t}</h2><p class="dek">${a.d}</p><p class="by">${byline(a)}</p>
      <div class="text">${p.slice(0, 2).join('')}<blockquote>${a.q}</blockquote>${p.slice(2).join('')}</div>
      <div class="more-reads"><h3>Keep reading</h3>${rel.map(x => `<a href="#story-${x.id}" data-read="${x.id}">${x.t}</a>`).join('')}</div></div>`;
  };
  const specHTML = p => `<div class="rd cat-${CAT[p.cat]}"><div class="plate">${pic(p.s)}<span class="badge">${p.score}</span></div>
    <p class="kick">${p.cat} review</p><h2 id="mTitle">${p.name}</h2><p class="dek">${p.tag}</p>
    <p class="by">Reviewed by ${who(p.a)} · ${fmt(p.date)} · ${p.price}</p>
    <div class="tbl"><table><caption class="sr">Technical specifications</caption><tbody>${p.specs.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table></div>
    <div class="pc"><div><h3>For</h3><ul>${p.pros.map(x => `<li>${x}</li>`).join('')}</ul></div><div><h3>Against</h3><ul>${p.cons.map(x => `<li>${x}</li>`).join('')}</ul></div></div>
    <div class="verdict"><h3>Verdict</h3><p>${p.v}</p></div></div>`;

  document.addEventListener('click', e => {
    const r = e.target.closest('[data-read]'), s = e.target.closest('[data-spec]');
    if (r) { e.preventDefault(); openModal(readerHTML(art(r.dataset.read)), r, '#story-' + r.dataset.read); }
    else if (s) openModal(specHTML(prod(s.dataset.spec)), s);
    else if (e.target.closest('[data-close]') || e.target === modal) closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') setMenu(false);
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab') { e.preventDefault(); $('[data-close]', sheet).focus(); }
  });
  const deep = location.hash.match(/^#story-(\w+)/);
  if (deep && art(deep[1])) openModal(readerHTML(art(deep[1])), null);

  /* ---------- Reading progress ---------- */
  const bar = $('#progress');
  let ticking = false;
  const update = () => {
    const max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();

  /* ---------- Newsletter ---------- */
  $('#nl').addEventListener('submit', e => {
    e.preventDefault();
    const input = $('#email'), msg = $('#nlMsg');
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
    input.setAttribute('aria-invalid', String(!ok));
    msg.className = 'msg ' + (ok ? 'ok' : 'err');
    msg.textContent = ok ? 'Thank you. Check your inbox to confirm.' : 'Please enter a valid email address, like name@example.com.';
    if (ok) input.value = '';
  });
})();
