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
  /* ---------- Illustrated scenes: shown wherever a story or review has no photo ---------- */
  const lg = (id, stops, d = '0,0,0,1') => { const [a, b, c, e] = d.split(','); return `<linearGradient id="${id}" x1="${a}" y1="${b}" x2="${c}" y2="${e}">${stops.map((s, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${s}"/>`).join('')}</linearGradient>`; };
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
    ${lg('g-wall', ['#f8f3ec', '#e5dccf'])}${lg('g-oak', ['#ecd9ba', '#d3b387'])}${lg('g-wall2', ['#3b2c4b', '#211731'])}${lg('g-oak2', ['#8d6c4d', '#58412f'])}
    ${lg('g-metal', ['#f6f6f4', '#b6bbc1', '#e9eaea'], '0,0,1,1')}${lg('g-slate', ['#39414f', '#5b6577', '#39414f'], '0,0,1,0')}${lg('g-dark', ['#1b1e26', '#0a0c10'])}
    ${lg('g-cream', ['#fffaf2', '#e4d9c6'], '0,0,1,1')}${lg('g-coral', ['#ff8a7a', '#e6483d'])}
    <linearGradient id="g-shaft" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="g-glow"><stop offset="0" stop-color="#ffd7a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffd7a0" stop-opacity="0"/></radialGradient>
    <filter id="f-soft" x="-40%" y="-60%" width="180%" height="220%"><feGaussianBlur stdDeviation="8"/></filter></defs></svg>`);
  const grp = (t, inner) => `<g transform="${t}">${inner}</g>`;
  const sh = (cx, cy, rx, ry, o = .3) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#3a2716" opacity="${o}" filter="url(#f-soft)"/>`;
  const grain = c => `<g fill="none" stroke="${c}" stroke-width="2"><path d="M0 385q200-14 400 0t400 0"/><path d="M0 450q200 12 400 0t400 0"/><path d="M0 525q200-12 400 0t400 0"/></g>`;
  const bgDay = '<rect width="800" height="330" fill="url(#g-wall)"/><rect y="326" width="800" height="274" fill="url(#g-oak)"/><path d="M0 327H800" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>' + grain('#a98a5e" stroke-opacity=".2') + '<polygon points="470,0 800,0 800,330 250,330" fill="url(#g-shaft)" opacity=".55"/><polygon points="420,327 800,327 800,600 120,600" fill="url(#g-shaft)" opacity=".4"/>';
  const bgEve = '<rect width="800" height="330" fill="url(#g-wall2)"/><rect y="326" width="800" height="274" fill="url(#g-oak2)"/><path d="M0 327H800" stroke="#fff" stroke-opacity=".2" stroke-width="3"/>' + grain('#2b1c10" stroke-opacity=".25');
  const bgShelf = '<rect width="800" height="600" fill="url(#g-wall)"/><polygon points="500,0 800,0 800,600 200,600" fill="url(#g-shaft)" opacity=".5"/><rect x="40" y="446" width="720" height="34" fill="#3a2716" opacity=".12" filter="url(#f-soft)"/><rect x="40" y="420" width="720" height="26" rx="4" fill="url(#g-oak)"/>';
  const mug = (x, y) => grp(`translate(${x} ${y})`, sh(8, 66, 60, 12) + '<path d="M-48 -52h96v92a28 28 0 0 1-28 28h-40a28 28 0 0 1-28-28z" fill="url(#g-cream)"/><path d="M48 -28h12a22 22 0 0 1 0 44h-12" fill="none" stroke="#eee3d2" stroke-width="10" stroke-linecap="round"/><ellipse cy="-52" rx="48" ry="11" fill="#f4ede0"/><ellipse cy="-51" rx="39" ry="8" fill="#6a4a30"/><g fill="#a98660" opacity=".55"><circle cx="-24" cy="6" r="2"/><circle cx="12" cy="24" r="2"/><circle cx="-8" cy="44" r="2"/><circle cx="26" cy="-6" r="2"/></g>');
  const card = (x, y, r) => grp(`translate(${x} ${y}) rotate(${r})`, sh(4, 50, 80, 9) + '<rect x="-72" y="-46" width="144" height="92" rx="11" fill="url(#g-coral)"/><rect x="-72" y="-18" width="144" height="14" fill="#fff" opacity=".3"/><rect x="-54" y="10" width="28" height="22" rx="4" fill="#f7dcae"/>');
  const bud = (x, y, s, r, f) => grp(`translate(${x} ${y}) rotate(${r}) scale(${f ? -s : s} ${s})`, sh(20, 70, 50, 10, .25) + '<path d="M14 -8C74 -24 112 26 78 74" fill="none" stroke="#23262e" stroke-width="12" stroke-linecap="round"/><rect x="-30" y="-24" width="62" height="46" rx="23" fill="url(#g-dark)"/><circle cx="-8" cy="-2" r="7" fill="#e6483d"/><ellipse cx="78" cy="76" rx="15" ry="22" fill="#1b1e26" transform="rotate(-24 78 76)"/>');
  const chargeCase = (x, y, s) => grp(`translate(${x} ${y}) scale(${s})`, sh(4, 40, 76, 10) + '<rect x="-62" y="-36" width="124" height="72" rx="32" fill="url(#g-cream)"/><path d="M-62 -4h124" stroke="#cdbfa8" stroke-width="3"/><circle cy="-20" r="4" fill="#e6483d"/>');
  const wswitch = (x, y) => grp(`translate(${x} ${y})`, sh(4, 76, 56, 10, .18) + '<rect x="-46" y="-72" width="92" height="144" rx="16" fill="#fbf8f2" stroke="#e0d6c6" stroke-width="2"/><rect x="-16" y="-38" width="32" height="76" rx="11" fill="#eee6d8" stroke="#dcd1bf"/><rect x="-16" y="-38" width="32" height="38" rx="11" fill="#fff" opacity=".7"/>');
  const hub = (x, y) => grp(`translate(${x} ${y})`, sh(4, 40, 60, 10) + '<rect x="-54" y="-36" width="108" height="72" rx="22" fill="url(#g-cream)"/><circle cy="-4" r="7" fill="#e6483d"/><circle cy="-4" r="13" fill="none" stroke="#e6483d" stroke-opacity=".35" stroke-width="2"/>');
  const phone = (x, y, r) => grp(`translate(${x} ${y}) rotate(${r})`, sh(6, 92, 50, 10) + '<rect x="-54" y="-94" width="108" height="188" rx="20" fill="#252932"/><rect x="-44" y="-84" width="52" height="52" rx="14" fill="#14171d"/><circle cx="-30" cy="-70" r="8" fill="#2f343f"/><circle cx="-12" cy="-52" r="8" fill="#2f343f"/>');
  const leaf = '<path d="M0 0C-22-30-24-70 0-104C24-70 22-30 0 0z"/>';
  const plant = (x, y) => grp(`translate(${x} ${y})`, sh(0, 62, 44, 9, .25) + `<g fill="#7a9a72"><g transform="rotate(-38)">${leaf}</g><g transform="rotate(34)">${leaf}</g></g><g fill="#93b08a"><g transform="rotate(-8) scale(1 1.1)">${leaf}</g><g transform="rotate(16) scale(.8)">${leaf}</g></g><path d="M-32 0h64l-9 60h-46z" fill="#d98b6c"/><rect x="-34" y="-4" width="68" height="10" rx="4" fill="#c97a5c"/>`);
  const notebook = (x, y, r) => grp(`translate(${x} ${y}) rotate(${r})`, sh(0, 84, 130, 14, .26) + '<rect x="-120" y="-80" width="240" height="160" rx="8" fill="#e8dfcb"/><rect x="-120" y="-80" width="18" height="160" rx="6" fill="#d4c8af"/><rect x="92" y="-80" width="9" height="160" fill="#e6483d" opacity=".9"/><g transform="rotate(-14)"><rect x="-96" y="-6" width="196" height="12" rx="6" fill="#23262e"/><rect x="70" y="-3" width="40" height="6" rx="3" fill="#8a8f99"/></g>');
  const wristwatch = (x, y, s, r, m) => grp(`translate(${x} ${y}) rotate(${r}) scale(${s})`, sh(8, 176, 74, 12) + '<rect x="-36" y="-176" width="72" height="352" rx="24" fill="url(#g-slate)"/><g fill="#272d38"><circle cy="108" r="5"/><circle cy="130" r="5"/><circle cy="152" r="5"/></g><circle r="80" fill="url(#g-metal)"/><circle r="68" fill="#cfd3d8"/><circle r="64" fill="url(#g-dark)"/><rect x="76" y="-16" width="14" height="32" rx="5" fill="#c4c8ce"/>' + (m === 'pulse' ? '<path d="M-44 6h20l10-26 14 48 12-36 8 14h28" fill="none" stroke="#ff7d6e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><text y="-30" text-anchor="middle" font-family="Inter,sans-serif" font-size="14" font-weight="600" fill="#fff">72 BPM</text>' : '<text y="-4" text-anchor="middle" font-family="Inter,sans-serif" font-size="34" font-weight="500" fill="#fff">10:42</text><text y="20" text-anchor="middle" font-family="Inter,sans-serif" font-size="11" fill="#b9bec7">MON 08 DEC</text><rect x="-30" y="34" width="60" height="11" rx="3" fill="none" stroke="#fff" stroke-width="1.5"/><rect x="-28" y="36" width="50" height="7" rx="2" fill="#fff"/>') + '<path d="M-50 -34A64 64 0 0 1 14 -62" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="6" stroke-linecap="round"/>');
  const ring = (x, y, s, r) => grp(`translate(${x} ${y}) rotate(${r}) scale(${s})`, sh(6, 36, 52, 9, .3) + '<ellipse rx="48" ry="42" fill="none" stroke="url(#g-metal)" stroke-width="15"/><ellipse rx="48" ry="42" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" transform="translate(-3 -3)"/><g fill="#7e848d"><circle cx="-14" cy="34" r="4"/><circle cy="38" r="4"/><circle cx="14" cy="34" r="4"/></g>');
  const lamp = (x, y, s, glow) => grp(`translate(${x} ${y}) scale(${s})`, (glow ? '<ellipse cx="150" cy="-60" rx="260" ry="190" fill="url(#g-glow)"/>' : '') + sh(0, 6, 90, 12) + '<ellipse rx="74" ry="14" fill="url(#g-metal)"/><ellipse cy="-6" rx="74" ry="14" fill="#dfe1e4"/><path d="M0 -8L-8 -150L104 -262" fill="none" stroke="#2c2f37" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(104 -262) rotate(32)"><path d="M-54 14a54 46 0 0 1 108 0z" fill="url(#g-coral)"/><ellipse cy="14" rx="54" ry="8" fill="#ffe3b3"/></g>');
  const speaker = (x, y, s) => grp(`translate(${x} ${y}) scale(${s})`, sh(0, 152, 96, 14, .32) + '<rect x="-74" y="-150" width="148" height="300" rx="46" fill="url(#g-slate)"/><g stroke="#fff" stroke-opacity=".09" stroke-width="2">' + Array.from({ length: 13 }, (_, i) => `<path d="M-66 ${-100 + i * 16}h132"/>`).join('') + '</g><rect x="-74" y="-54" width="148" height="14" fill="url(#g-coral)"/><ellipse cy="-146" rx="62" ry="9" fill="#d2d6db"/><g fill="#6b7280"><circle cx="-24" cy="-146" r="3"/><circle cy="-146" r="3"/><circle cx="24" cy="-146" r="3"/></g>');
  const linen = '<rect x="120" y="290" width="560" height="290" rx="18" fill="#f1e8d9"/><g fill="none" stroke="#d6c8af" stroke-width="3" opacity=".7"><path d="M120 360q280 28 560 0"/><path d="M120 440q280-24 560 0"/><path d="M260 290q-14 150 0 290"/></g>';
  const SCENES = {
    s2: () => bgDay + mug(690, 372) + card(220, 492, -8) + bud(250, 366, 1.1, -8) + bud(550, 392, 1.1, 10, true),
    s3: () => bgDay + wswitch(250, 170) + plant(115, 352) + hub(450, 430) + phone(640, 430, -10),
    s6: () => bgDay + linen + ring(340, 400, 1.25, -8) + wristwatch(540, 380, .78, -24),
    s7: () => bgShelf + speaker(380, 285, .9) + plant(620, 360),
    s8: () => bgEve + lamp(190, 470, 1, true) + notebook(530, 470, -5) + mug(690, 430),
    p1: () => bgDay + wristwatch(400, 320, 1.15, -14, 'pulse'),
    p2: () => bgDay + chargeCase(400, 440, 1.5) + bud(240, 260, 1.25, -10) + bud(560, 270, 1.25, 12, true),
    p3: () => bgDay + lamp(300, 470, 1.1) + notebook(570, 470, 4),
    p4: () => bgDay + speaker(400, 330, 1.05)
  };
  const visual = (id, n) => SCENES[id] ? `<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SCENES[id]()}</svg>` : plate(n);

  /* Photos: ids listed in data.js (photos: [...]) show <id>.jpg from the main folder over the illustration */
  const havePhoto = new Set(D.photos || []);
  const photo = (id, alt, pos) => havePhoto.has(id) ? `<img src="${id}.jpg" alt="${alt || ''}" loading="lazy" decoding="async"${pos ? ` style="--pos:${pos}"` : ''}>` : '';
  document.addEventListener('error', e => { if (e.target && e.target.tagName === 'IMG') (e.target.closest('.band') || e.target).remove(); }, true);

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
      <a class="plate" href="#story-${a.id}" data-read="${a.id}" tabindex="-1" aria-hidden="true">${visual(a.id, n)}${photo(a.id, '', a.pos)}</a>
      <p class="kick">${a.cat}</p><h3><a href="#story-${a.id}" data-read="${a.id}">${a.t}</a></h3>
      <p class="dek">${a.d}</p><p class="by">${byline(a)}</p></article>`;
  };
  const pcard = (p, i) => `<article class="story reveal cat-${CAT[p.cat]}" style="--d:${i * 80}ms">
      <div class="plate">${visual(p.id)}${photo(p.id, '')}<span class="badge" aria-label="Score ${p.score} out of 10">${p.score}</span></div>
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
      <a class="plate reveal cat-${CAT[lead.cat]}" href="#story-${lead.id}" data-read="${lead.id}" tabindex="-1" aria-hidden="true">${visual(lead.id, 0)}${photo(lead.id, '', lead.pos)}</a>`);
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
    return `<div class="rd cat-${CAT[a.cat]}"><div class="plate">${visual(a.id, n)}${photo(a.id, a.alt || a.t, a.pos)}</div>
      <p class="kick">${a.cat}</p><h2 id="mTitle">${a.t}</h2><p class="dek">${a.d}</p><p class="by">${byline(a)}</p>
      <div class="text">${p.slice(0, 2).join('')}<blockquote>${a.q}</blockquote>${p.slice(2).join('')}</div>
      <div class="more-reads"><h3>Keep reading</h3>${rel.map(x => `<a href="#story-${x.id}" data-read="${x.id}">${x.t}</a>`).join('')}</div></div>`;
  };
  const specHTML = p => `<div class="rd cat-${CAT[p.cat]}"><div class="plate">${visual(p.id)}${photo(p.id, p.name)}<span class="badge">${p.score}</span></div>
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
