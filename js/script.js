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

  const CAT = { 'Getting Started': 'w', Skills: 'a', Platforms: 's', Money: 'e', Stories: 'i' };
  const who = k => D.authors[k][0];
  const art = id => D.articles.find(a => a.id === id);
  const gde = id => D.guides.find(g => g.id === id);

  /* ---------- Shell: utility bar, header, newsletter, footer ---------- */
  const links = [['home', 'index.html', 'Home'], ['magazine', 'magazine.html', 'Magazine'], ['guides', 'guides.html', 'Guides'], ['', '#newsletter', 'Newsletter']];
  const header = $('#siteHeader');
  header.insertAdjacentHTML('beforebegin', `<div class="util"><div class="wrap"><span>${D.tagline}</span><a href="#newsletter">Subscribe</a></div></div>`);
  header.innerHTML = `<div class="wrap bar">
    <a class="brand" href="index.html" aria-label="TrendSphere home">TrendSphere</a>
    <nav id="nav" class="nav" aria-label="Main">${links.map(([p, h, t]) => `<a href="${h}"${p === page ? ' class="active" aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
    <div class="tools">
      <button id="themeBtn" class="icon-btn" aria-label="Switch to dark theme"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg></button>
      <button id="menuBtn" class="icon-btn burger" aria-expanded="false" aria-controls="nav" aria-label="Open menu"><span></span><span></span><span></span></button>
    </div></div>`;

  $('#nlSlot').innerHTML = `<section class="wrap sec" id="newsletter"><div class="news">
    <h2>Start your freelance career, one email at a time.</h2>
    <p>One considered email every Friday: a practical guide, a platform tip and one lesson from the week.</p>
    <form id="nl" class="nl-form" novalidate><label class="sr" for="email">Email address</label>
      <input id="email" type="email" placeholder="you@example.com" autocomplete="email" required>
      <button class="btn btn-accent" type="submit">Subscribe</button></form>
    <p class="msg" id="nlMsg" role="status" aria-live="polite"></p></div></section>`;

  $('#siteFooter').innerHTML = `<div class="wrap foot-grid">
    <div><a class="brand" href="index.html">TrendSphere</a><p>${D.tagline}. Practical guides for people building a career online.</p></div>
    <div><h3>Read</h3><a href="index.html">Home</a><a href="magazine.html">The Magazine</a><a href="guides.html">Guides</a></div>
    <div><h3>Sections</h3>${D.cats.map(c => `<a href="magazine.html">${c}</a>`).join('')}</div>
    <div><h3>Tools</h3><a href="guides.html#rate">Rate calculator</a><a href="#newsletter">Newsletter</a><a href="#top">Back to top</a></div></div>
    <p class="wrap copy">&copy; ${new Date().getFullYear()} TrendSphere Media. All rights reserved.</p>`;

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

  /* ---------- Illustrated scenes: freelancer desks, devices and screens ---------- */
  const lg = (id, stops, d = '0,0,0,1') => { const [a, b, c, e] = d.split(','); return `<linearGradient id="${id}" x1="${a}" y1="${b}" x2="${c}" y2="${e}">${stops.map((s, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${s}"/>`).join('')}</linearGradient>`; };
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
    ${lg('g-wall', ['#f8f3ec', '#e5dccf'])}${lg('g-oak', ['#ecd9ba', '#d3b387'])}
    ${lg('g-metal', ['#f6f6f4', '#b6bbc1', '#e9eaea'], '0,0,1,1')}${lg('g-slate', ['#39414f', '#5b6577', '#39414f'], '0,0,1,0')}
    ${lg('g-cream', ['#fffaf2', '#e4d9c6'], '0,0,1,1')}${lg('g-coral', ['#ff8a7a', '#e6483d'])}
    <linearGradient id="g-shaft" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="f-soft" x="-40%" y="-60%" width="180%" height="220%"><feGaussianBlur stdDeviation="8"/></filter></defs></svg>`);
  const grp = (t, inner) => `<g transform="${t}">${inner}</g>`;
  const sh = (cx, cy, rx, ry, o = .3) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#3a2716" opacity="${o}" filter="url(#f-soft)"/>`;
  const bgDay = '<rect width="800" height="330" fill="url(#g-wall)"/><rect y="326" width="800" height="274" fill="url(#g-oak)"/><path d="M0 327H800" stroke="#fff" stroke-opacity=".55" stroke-width="3"/><g fill="none" stroke="#a98a5e" stroke-opacity=".2" stroke-width="2"><path d="M0 385q200-14 400 0t400 0"/><path d="M0 450q200 12 400 0t400 0"/><path d="M0 525q200-12 400 0t400 0"/></g><polygon points="470,0 800,0 800,330 250,330" fill="url(#g-shaft)" opacity=".55"/><polygon points="420,327 800,327 800,600 120,600" fill="url(#g-shaft)" opacity=".4"/>';
  const mug = (x, y) => grp(`translate(${x} ${y})`, sh(8, 66, 60, 12) + '<path d="M-48 -52h96v92a28 28 0 0 1-28 28h-40a28 28 0 0 1-28-28z" fill="url(#g-cream)"/><path d="M48 -28h12a22 22 0 0 1 0 44h-12" fill="none" stroke="#eee3d2" stroke-width="10" stroke-linecap="round"/><ellipse cy="-52" rx="48" ry="11" fill="#f4ede0"/><ellipse cy="-51" rx="39" ry="8" fill="#6a4a30"/><g fill="#a98660" opacity=".55"><circle cx="-24" cy="6" r="2"/><circle cx="12" cy="24" r="2"/><circle cx="-8" cy="44" r="2"/></g>');
  const notebook = (x, y, r) => grp(`translate(${x} ${y}) rotate(${r})`, sh(0, 84, 130, 14, .26) + '<rect x="-120" y="-80" width="240" height="160" rx="8" fill="#e8dfcb"/><rect x="-120" y="-80" width="18" height="160" rx="6" fill="#d4c8af"/><rect x="92" y="-80" width="9" height="160" fill="#e6483d" opacity=".9"/><g transform="rotate(-14)"><rect x="-96" y="-6" width="196" height="12" rx="6" fill="#23262e"/><rect x="70" y="-3" width="40" height="6" rx="3" fill="#8a8f99"/></g>');
  const leaf = '<path d="M0 0C-22-30-24-70 0-104C24-70 22-30 0 0z"/>';
  const plant = (x, y, s = 1) => grp(`translate(${x} ${y}) scale(${s})`, sh(0, 62, 44, 9, .25) + `<g fill="#7a9a72"><g transform="rotate(-38)">${leaf}</g><g transform="rotate(34)">${leaf}</g></g><g fill="#93b08a"><g transform="rotate(-8) scale(1 1.1)">${leaf}</g><g transform="rotate(16) scale(.8)">${leaf}</g></g><path d="M-32 0h64l-9 60h-46z" fill="#d98b6c"/><rect x="-34" y="-4" width="68" height="10" rx="4" fill="#c97a5c"/>`);
  const star = 'M0-8L2.4-2.5 8.2-2.2 3.7 1.4 5.2 7 0 3.8-5.2 7-3.7 1.4-8.2-2.2-2.4-2.5z';
  /* screens (laptop coordinates x -150..150, y -110..66) */
  const siteBody = '<rect x="-130" y="-66" width="150" height="14" rx="3" fill="#17101f"/><rect x="-130" y="-44" width="112" height="8" rx="3" fill="#b8bec9"/><rect x="-130" y="-28" width="64" height="20" rx="10" fill="#e6483d"/><rect x="40" y="-72" width="100" height="92" rx="8" fill="#d9cffb"/><circle cx="90" cy="-26" r="26" fill="#4527c9"/><g fill="#eef0f5"><rect x="-130" y="28" width="82" height="30" rx="5"/><rect x="-40" y="28" width="82" height="30" rx="5"/><rect x="50" y="28" width="82" height="30" rx="5"/></g>';
  const uiSite = '<rect x="-150" y="-110" width="300" height="22" fill="#e8ebf1"/><circle cx="-138" cy="-99" r="4" fill="#e6483d"/><circle cx="-126" cy="-99" r="4" fill="#f2b84b"/><circle cx="-114" cy="-99" r="4" fill="#58b77a"/>' + siteBody;
  const uiGrid = '<rect x="-150" y="-110" width="300" height="176" fill="#f4f6fa"/><rect x="-136" y="-96" width="100" height="14" rx="3" fill="#17101f"/>' + [['#d9cffb', 0, 0], ['#ffd8dc', 1, 0], ['#f3e3c4', 2, 0], ['#ffd8dc', 0, 1], ['#d9cffb', 1, 1], ['#e6483d', 2, 1]].map(([c, i, j]) => `<rect x="${-136 + i * 94}" y="${-70 + j * 70}" width="86" height="60" rx="6" fill="${c}"/>`).join('');
  const uiList = '<rect x="-150" y="-110" width="300" height="176" fill="#f4f6fa"/>' + [0, 1, 2].map(i => `<g transform="translate(0 ${-98 + i * 54})"><rect x="-138" width="276" height="46" rx="8" fill="#fff"/><circle cx="-114" cy="23" r="12" fill="${['#d9cffb', '#ffd8dc', '#f3e3c4'][i]}"/><rect x="-92" y="11" width="110" height="8" rx="3" fill="#17101f"/><rect x="-92" y="27" width="76" height="7" rx="3" fill="#b8bec9"/><rect x="72" y="13" width="54" height="20" rx="10" fill="#e6483d"/></g>`).join('');
  const uiTimeline = '<rect x="-150" y="-110" width="300" height="176" fill="#1b1e26"/><rect x="-60" y="-100" width="120" height="66" rx="6" fill="#d9cffb"/><circle cy="-67" r="14" fill="#4527c9"/><path d="M-4 -74l12 7-12 7z" fill="#fff"/>' + [['#e6483d', -130, 90, 0], ['#8b6cf0', -30, 110, 0], ['#f3a8b3', -130, 50, 1], ['#4527c9', -70, 130, 1], ['#f3e3c4', -130, 70, 2]].map(([c, x, w, r]) => `<rect x="${x}" y="${-22 + r * 18}" width="${w}" height="14" rx="3" fill="${c}"/>`).join('') + '<rect x="-20" y="-28" width="3" height="80" fill="#fff"/>';
  const uiWarn = '<rect x="-150" y="-110" width="300" height="176" fill="#fff5f4"/><g class="fl"><path d="M0-84L52 10h-104z" fill="#e6483d"/><rect x="-5" y="-50" width="10" height="34" rx="4" fill="#fff"/><circle cy="-2" r="6" fill="#fff"/></g><rect x="-80" y="26" width="160" height="9" rx="4" fill="#d8a29d"/><rect x="-54" y="44" width="108" height="9" rx="4" fill="#ecc8c4"/>';
  const uiGig = '<rect x="-48" y="-98" width="96" height="196" fill="#f4f6fa"/><rect x="-38" y="-86" width="76" height="62" rx="8" fill="#e6483d"/><circle cy="-55" r="18" fill="#fff" opacity=".8"/><rect x="-38" y="-14" width="70" height="8" rx="3" fill="#17101f"/><rect x="-38" y="2" width="48" height="7" rx="3" fill="#b8bec9"/>' + [0, 1, 2, 3, 4].map(i => `<path transform="translate(${-30 + i * 15} 30) scale(.9)" d="${star}" fill="#f2b84b"/>`).join('') + '<rect x="-38" y="52" width="76" height="26" rx="13" fill="#17101f"/><rect x="-18" y="62" width="36" height="6" rx="3" fill="#fff"/>';
  /* devices */
  const laptop = (x, y, s, screen) => grp(`translate(${x} ${y}) scale(${s})`, sh(0, 88, 190, 14, .3) + '<path d="M-176 70h352l22 18h-396z" fill="url(#g-metal)"/><rect x="-160" y="-120" width="320" height="196" rx="14" fill="#1c1f27"/><rect x="-150" y="-110" width="300" height="176" rx="6" fill="#f4f6fa"/>' + screen + '<rect x="-44" y="74" width="88" height="6" rx="3" fill="#cfd3d8"/>');
  const tablet = (x, y, r, screen) => grp(`translate(${x} ${y}) rotate(${r})`, sh(4, 78, 90, 10, .26) + '<rect x="-98" y="-70" width="196" height="140" rx="14" fill="#252932"/><rect x="-88" y="-60" width="176" height="120" rx="6" fill="#f4f6fa"/>' + grp('translate(0 12) scale(.57)', screen));
  const ph = (x, y, s, r, screen) => grp(`translate(${x} ${y}) rotate(${r}) scale(${s})`, sh(6, 112, 60, 10, .28) + '<rect x="-56" y="-108" width="112" height="216" rx="22" fill="#252932"/><rect x="-48" y="-98" width="96" height="196" rx="16" fill="#f4f6fa"/>' + screen + '<rect x="-16" y="-104" width="32" height="6" rx="3" fill="#252932"/>');
  const browser = (x, y, s) => grp(`translate(${x} ${y}) scale(${s})`, sh(6, 128, 190, 14, .28) + '<rect x="-190" y="-124" width="380" height="250" rx="14" fill="#fff"/><path d="M-190 -94v-16a14 14 0 0 1 14-14h352a14 14 0 0 1 14 14v16z" fill="#e8ebf1"/><circle cx="-170" cy="-109" r="5" fill="#e6483d"/><circle cx="-154" cy="-109" r="5" fill="#f2b84b"/><circle cx="-138" cy="-109" r="5" fill="#58b77a"/><rect x="-110" y="-117" width="190" height="16" rx="8" fill="#fff"/>' + grp('translate(0 12) scale(1.28 1.2)', siteBody));
  const calendar = (x, y, s) => grp(`translate(${x} ${y}) scale(${s})`, sh(4, 98, 100, 10, .18) + '<rect x="-100" y="-96" width="200" height="190" rx="10" fill="#fffdf8" stroke="#e3d9c8" stroke-width="2"/><path d="M-100 -86a10 10 0 0 1 10-10h180a10 10 0 0 1 10 10v26h-200z" fill="url(#g-coral)"/><g fill="#fff"><circle cx="-60" cy="-96" r="5"/><circle cx="60" cy="-96" r="5"/></g>' + Array.from({ length: 20 }, (_, i) => `<rect x="${-82 + (i % 5) * 35}" y="${-44 + (i / 5 | 0) * 34}" width="26" height="24" rx="5" fill="${[1, 3, 7, 8, 12, 16].includes(i) ? '#e6483d' : '#efe7d7'}"/>`).join(''));
  const calcDev = (x, y, s, r) => grp(`translate(${x} ${y}) rotate(${r}) scale(${s})`, sh(6, 104, 70, 10, .28) + '<rect x="-66" y="-100" width="132" height="200" rx="16" fill="#252932"/><rect x="-54" y="-88" width="108" height="40" rx="8" fill="#cfe3d1"/><rect x="-30" y="-74" width="76" height="12" rx="3" fill="#4a5d4d"/>' + Array.from({ length: 12 }, (_, i) => `<rect x="${-54 + (i % 4) * 28}" y="${-36 + (i / 4 | 0) * 38}" width="24" height="30" rx="6" fill="${i === 11 ? '#e6483d' : '#3b4150'}"/>`).join(''));
  const coins = (x, y) => grp(`translate(${x} ${y})`, sh(0, 22, 50, 8, .28) + [0, 1, 2].map(i => `<ellipse cy="${-i * 12}" rx="38" ry="12" fill="#e0a93a"/><ellipse cy="${-i * 12 - 4}" rx="38" ry="12" fill="#f4c95d"/>`).join('') + '<g class="fl"><circle cx="64" cy="-34" r="22" fill="#f4c95d"/><circle cx="64" cy="-34" r="15" fill="none" stroke="#e0a93a" stroke-width="3"/></g>');
  const notif = (x, y) => grp(`translate(${x} ${y})`, '<g class="fl"><rect x="-84" y="-30" width="168" height="60" rx="16" fill="#fff"/><circle cx="-52" r="16" fill="#e6483d"/><path d="M-59 0l5 5 10-11" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><rect x="-26" y="-12" width="92" height="9" rx="4" fill="#17101f"/><rect x="-26" y="5" width="62" height="8" rx="4" fill="#b8bec9"/></g>');
  const envelope = (x, y, r) => grp(`translate(${x} ${y}) rotate(${r})`, sh(4, 60, 90, 10, .25) + '<rect x="-90" y="-56" width="180" height="116" rx="10" fill="url(#g-cream)"/><path d="M-90 -46L0 14l90-60" fill="none" stroke="#cdbfa8" stroke-width="3"/><circle cy="12" r="14" fill="#e6483d"/><path d="M-5 12l4 4 7-8" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>');
  const bubbles = (x, y) => grp(`translate(${x} ${y})`, '<g class="fl"><path d="M-90 -40h150a16 16 0 0 1 16 16v30a16 16 0 0 1-16 16h-110l-24 22v-22h-16a16 16 0 0 1-16-16v-30a16 16 0 0 1 16-16z" fill="#fff"/><rect x="-74" y="-24" width="96" height="8" rx="4" fill="#17101f"/><rect x="-74" y="-6" width="60" height="8" rx="4" fill="#b8bec9"/></g><g class="fl2"><path d="M-10 78h110a16 16 0 0 1 16 16v26a16 16 0 0 1-16 16h-14v20l-24-20h-72a16 16 0 0 1-16-16v-26a16 16 0 0 1 16-16z" fill="#e6483d"/><rect x="2" y="92" width="80" height="8" rx="4" fill="#fff"/><rect x="2" y="108" width="50" height="8" rx="4" fill="#fff" opacity=".7"/></g>');
  const SCENES = {
    f1: () => bgDay + plant(100, 352) + laptop(360, 300, 1.05, uiSite) + notebook(610, 522, -6) + mug(690, 382) + notif(610, 170),
    f2: () => bgDay + calendar(300, 232, 1.15) + notebook(580, 480, -4) + mug(120, 430),
    f3: () => bgDay + notebook(470, 505, -3) + laptop(270, 312, .88, uiTimeline) + tablet(620, 400, 6, uiGrid),
    f4: () => bgDay + plant(110, 352) + laptop(400, 305, 1.1, uiGrid) + mug(690, 385),
    f5: () => bgDay + laptop(300, 310, .95, uiList) + ph(610, 392, 1, 6, uiGig),
    f6: () => bgDay + plant(110, 352) + calcDev(330, 430, 1.15, -6) + coins(560, 470),
    f7: () => bgDay + laptop(390, 305, 1.05, uiWarn) + mug(680, 385) + envelope(160, 470, -8),
    f8: () => bgDay + plant(230, 392, .7) + plant(420, 382, .95) + plant(630, 372, 1.25),
    g1: () => bgDay + laptop(390, 305, 1.1, uiList) + coins(660, 480),
    g2: () => bgDay + plant(140, 352) + ph(400, 330, 1.45, 0, uiGig) + coins(620, 470),
    g3: () => bgDay + plant(130, 352) + envelope(300, 410, -6) + bubbles(570, 260),
    g4: () => bgDay + plant(100, 352) + browser(410, 300, 1.05)
  };
  /* flat geometric fallback for any story added later without a scene */
  const plates = [
    '<circle class="s1" cx="150" cy="150" r="92"/><path class="s2" d="M230 300a130 130 0 0 1 170-130V300z"/><circle class="s3" cx="312" cy="68" r="24"/>',
    '<rect class="s1" x="40" y="36" width="150" height="228" rx="75"/><rect class="s2" x="212" y="92" width="148" height="172"/><circle class="s3" cx="286" cy="58" r="28"/>',
    '<path class="s1" d="M0 300V170a160 160 0 0 1 320 0v130z"/><circle class="s2" cx="322" cy="84" r="56"/><rect class="s3" x="56" y="58" width="96" height="12"/>'
  ];
  const visual = (id, n = 0) => SCENES[id] ? `<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SCENES[id]()}</svg>` : `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${plates[n % plates.length]}</svg>`;

  /* Photos: ids listed in data.js (photos: [...]) show <id>.jpg from the main folder over the illustration */
  const havePhoto = new Set(D.photos || []);
  const photo = (id, alt, pos) => havePhoto.has(id) ? `<img src="${id}.jpg" alt="${alt || ''}" loading="lazy" decoding="async"${pos ? ` style="--pos:${pos}"` : ''}>` : '';
  document.addEventListener('error', e => { if (e.target && e.target.tagName === 'IMG') (e.target.closest('.band') || e.target).remove(); }, true);

  /* ---------- Reveal and count-up ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    setTimeout(() => e.target.style.setProperty('--d', '0ms'), 1800);
  }), { threshold: .1 }) : null;
  const watchEls = els => els.forEach(el => io ? io.observe(el) : el.classList.add('in'));
  const watch = r => watchEls($$('.reveal:not(.in)', r));
  const put = (sel, html) => { const el = $(sel); if (el) { el.innerHTML = html; watch(el); } return el; };
  const once = (el, fn) => {
    if (!('IntersectionObserver' in window)) return fn();
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { threshold: .5 });
    o.observe(el);
  };

  /* ---------- Components ---------- */
  const byline = a => `By ${who(a.a)} · ${a.min} min read`;
  const story = (a, i, big) => `<article class="story reveal cat-${CAT[a.cat]}${big ? ' big' : ''}" style="--d:${i * 90}ms">
      <a class="plate" href="#story-${a.id}" data-read="${a.id}" tabindex="-1" aria-hidden="true">${visual(a.id, D.articles.indexOf(a))}${photo(a.id, '', a.pos)}</a>
      <p class="kick">${a.cat}</p><h3><a href="#story-${a.id}" data-read="${a.id}">${a.t}</a></h3>
      <p class="dek">${a.d}</p><p class="by">${byline(a)}</p></article>`;
  const gcard = (g, i) => `<article class="story reveal cat-s" style="--d:${i * 90}ms">
      <div class="plate">${visual(g.id)}${photo(g.id, '')}<span class="badge" aria-label="Beginner fit ${g.fit} out of 5">${g.fit}/5</span></div>
      <p class="kick">${g.ex}</p><h3>${g.name}</h3><p class="dek">${g.tag}</p>
      <ul class="hl">${g.bullets.map(b => `<li>${b}</li>`).join('')}</ul>
      <p class="by">Beginner fit ${g.fit} of 5 · Reviewed by ${who(g.a)}</p>
      <button class="link" data-spec="${g.id}">Read the full guide</button></article>`;
  const words = t => t.split(' ').map((w, i) => `<span class="w"><i style="--i:${i}">${w}</i></span>`).join(' ');

  const mast = $('.mast-title');
  if (mast) {
    const t = mast.textContent;
    mast.setAttribute('aria-label', t);
    mast.innerHTML = [...t].map((c, i) => `<span aria-hidden="true" style="--i:${i}">${c}</span>`).join('');
  }

  /* Home */
  if (page === 'home') {
    const lead = art('f1');
    put('#lead', `<div class="txt cat-${CAT[lead.cat]}"><p class="kick">${lead.cat} · Cover story</p>
      <h2><a href="#story-${lead.id}" data-read="${lead.id}">${words(lead.t)}</a></h2><p class="dek">${lead.d}</p>
      <p class="by">${byline(lead)}</p><a class="btn btn-ink" href="#story-${lead.id}" data-read="${lead.id}">Read the story</a></div>
      <a class="plate cat-${CAT[lead.cat]}" href="#story-${lead.id}" data-read="${lead.id}" tabindex="-1" aria-hidden="true">${visual(lead.id)}${photo(lead.id, '', lead.pos)}</a>`);
    const tk = $('#tk');
    if (tk) { const html = D.skills.map(s => `<span>${s}</span>`).join(''); tk.innerHTML = html + html; }
    put('#stats', [[D.articles.length, 'stories'], [D.guides.length, 'platform guides'], [D.cats.length, 'sections'], [1, 'free rate calculator']].map(([n, l]) => `<div class="stat reveal"><b data-count="${n}">${n}</b><span>${l}</span></div>`).join(''));
    $$('[data-count]').forEach(el => {
      const t = +el.dataset.count;
      once(el, () => {
        if (reduce) return;
        const s = performance.now();
        const f = n => { const k = Math.min((n - s) / 1300, 1); el.textContent = Math.round(t * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); };
        requestAnimationFrame(f);
      });
    });
    const steps = $('#steps');
    if (steps) {
      steps.innerHTML = D.steps.map((s, i) => `<li style="--d:${i * 160}ms"><h3>${s.t}</h3><p>${s.d}</p><a class="link" href="#story-${s.id}" data-read="${s.id}">Read the guide</a></li>`).join('');
      watchEls($$('li', steps));
    }
    put('#latest', ['f2', 'f3', 'f5'].map((id, i) => story(art(id), i)).join(''));
    put('#money', ['f6', 'f7'].map((id, i) => story(art(id), i)).join(''));
    put('#mostread', D.hot.map((id, i) => `<li class="reveal" style="--d:${i * 70}ms"><b>${i + 1}</b><div><a href="#story-${id}" data-read="${id}">${art(id).t}</a><p class="by">${art(id).cat} · ${art(id).min} min read</p></div></li>`).join(''));
    put('#picks', [...D.guides].sort((a, b) => b.fit - a.fit).map((g, i) => `<li class="reveal" style="--d:${i * 70}ms"><b>${g.fit}/5</b><div><p class="kick">${g.ex}</p><h3><button class="tlink" data-spec="${g.id}">${g.name}</button></h3><p class="dek">${g.tag}</p></div></li>`).join(''));
    put('#team', Object.values(D.authors).map(([n, r], i) => `<li class="reveal" style="--d:${i * 70}ms"><i aria-hidden="true">${n.split(' ').map(w => w[0]).join('')}</i><b>${n}</b><span>${r}</span></li>`).join(''));
    const m = $('#masthead');
    if (m && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => document.body.classList.toggle('past-mast', !e.isIntersecting)).observe(m);
  }

  /* Magazine */
  if ($('#feed')) {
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

  /* Guides */
  if ($('#products')) {
    put('#products', D.guides.map(gcard).join(''));
    const top = Math.max(...D.guides.map(g => g.fit));
    const row = (l, f, hi) => `<tr><th scope="row">${l}</th>${D.guides.map(g => `<td${hi && hi(g) ? ' class="best"' : ''}>${f(g)}</td>`).join('')}</tr>`;
    put('#compare', `<table><caption class="sr">Comparison of ways to find work</caption><thead><tr><th><span class="sr">Feature</span></th>${D.guides.map(g => `<th scope="col">${g.name}</th>`).join('')}</tr></thead><tbody>
      ${row('Examples', g => g.ex.replace(/^Examples?: /, ''))}${row('Beginner fit', g => g.fit + ' / 5', g => g.fit === top)}${row('Setup time', g => g.specs[2][1])}${row('Competition', g => g.specs[3][1])}${row('Best for', g => g.specs[1][1])}</tbody></table>`);
  }

  /* Rate calculator */
  if ($('#rateForm')) {
    const num = id => parseFloat($('#' + id).value);
    const fmt = n => isFinite(n) ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '\u2014';
    const tween = (el, to) => {
      const from = parseFloat(el.dataset.v) || 0;
      el.dataset.v = isFinite(to) ? to : 0;
      if (reduce || !isFinite(to)) { el.textContent = fmt(to); return; }
      const t0 = performance.now();
      const f = t => { const k = Math.min((t - t0) / 600, 1); el.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    };
    const run = () => {
      const goal = num('rGoal'), hours = num('rHours'), off = num('rOff'), fee = num('rFee');
      const perMonth = hours * (52 - off) / 12;
      const gross = goal / (1 - fee / 100);
      const rate = gross / perMonth;
      const ok = goal >= 0 && hours > 0 && off >= 0 && off < 52 && fee >= 0 && fee < 100 && perMonth > 0;
      tween($('#rRate'), ok ? rate : NaN); tween($('#rGross'), ok ? gross : NaN); tween($('#rBill'), ok ? perMonth : NaN); tween($('#rProj'), ok ? rate * 10 * 1.2 : NaN);
      $('#rMeter').style.width = ok ? (100 - fee) + '%' : '0';
      $('#rKeep').textContent = ok ? `You keep about ${Math.round(100 - fee)}% of every payment.` : 'Enter valid numbers to see your rate.';
    };
    $('#rateForm').addEventListener('input', run);
    $('#rateForm').addEventListener('submit', e => e.preventDefault());
    run();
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
    const rel = [...D.articles.filter(x => x !== a && x.cat === a.cat), ...D.articles.filter(x => x !== a && x.cat !== a.cat)].slice(0, 2);
    const p = a.b.map(t => `<p>${t}</p>`);
    return `<div class="rd cat-${CAT[a.cat]}"><div class="plate">${visual(a.id, D.articles.indexOf(a))}${photo(a.id, a.alt || a.t, a.pos)}</div>
      <p class="kick">${a.cat}</p><h2 id="mTitle">${a.t}</h2><p class="dek">${a.d}</p><p class="by">${byline(a)}</p>
      <div class="text">${p.slice(0, 2).join('')}<blockquote>${a.q}</blockquote>${p.slice(2).join('')}</div>
      <div class="more-reads"><h3>Keep reading</h3>${rel.map(x => `<a href="#story-${x.id}" data-read="${x.id}">${x.t}</a>`).join('')}</div></div>`;
  };
  const guideHTML = g => `<div class="rd cat-s"><div class="plate">${visual(g.id)}${photo(g.id, g.name)}<span class="badge">${g.fit}/5</span></div>
    <p class="kick">${g.ex}</p><h2 id="mTitle">${g.name}</h2><p class="dek">${g.tag}</p>
    <p class="by">Beginner fit ${g.fit} of 5 · Reviewed by ${who(g.a)}</p>
    <div class="tbl"><table><caption class="sr">How it works</caption><tbody>${g.specs.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table></div>
    <div class="pc"><div><h3>For</h3><ul>${g.pros.map(x => `<li>${x}</li>`).join('')}</ul></div><div><h3>Against</h3><ul>${g.cons.map(x => `<li>${x}</li>`).join('')}</ul></div></div>
    <div class="verdict"><h3>Verdict</h3><p>${g.v}</p></div></div>`;

  document.addEventListener('click', e => {
    const r = e.target.closest('[data-read]'), s = e.target.closest('[data-spec]');
    if (r) { e.preventDefault(); openModal(readerHTML(art(r.dataset.read)), r, '#story-' + r.dataset.read); }
    else if (s) openModal(guideHTML(gde(s.dataset.spec)), s);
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

  /* ---------- Scroll effects: progress bar, parallax, header that hides ---------- */
  const bar = $('#progress');
  let ticking = false, lastY = scrollY;
  const frame = () => {
    ticking = false;
    const y = scrollY, max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    if (Math.abs(y - lastY) > 6) {
      header.classList.toggle('hide', y > lastY && y > 240 && !nav.classList.contains('open'));
      lastY = y;
    }
    if (reduce) return;
    for (const p of $$('.plate')) {
      const r = p.getBoundingClientRect();
      if (r.bottom < -60 || r.top > innerHeight + 60) continue;
      const lim = r.height * .035, c = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      p.style.setProperty('--py', Math.max(-lim, Math.min(lim, -c * r.height * .08)).toFixed(1) + 'px');
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame);
  frame();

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
