(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ---------- Snow (single canvas, capped particle count) ---------- */
  const cv = $('#snow'), ctx = cv.getContext('2d');
  let W, H, flakes = [], running = true, boost = 1;
  const sizeCanvas = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  const initSnow = () => {
    const n = W < 700 ? 50 : 100;
    flakes = Array.from({ length: n }, () => ({
      x: rand(0, W), y: rand(0, H), r: rand(.8, 2.8), v: rand(.3, 1.1), p: rand(0, 6.3), a: rand(.35, .9)
    }));
  };
  const drawSnow = () => {
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      if (!reduce) {
        f.y += f.v * boost; f.p += .01; f.x += Math.sin(f.p) * .4;
        if (f.y > H + 4) { f.y = -4; f.x = rand(0, W); }
      }
      ctx.fillStyle = `rgba(255,255,255,${f.a})`;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
  };
  const loop = () => { if (running) drawSnow(); requestAnimationFrame(loop); };
  sizeCanvas(); initSnow();
  addEventListener('resize', () => { sizeCanvas(); initSnow(); });
  document.addEventListener('visibilitychange', () => { running = !document.hidden; });
  reduce ? drawSnow() : loop();

  /* ---------- Stars ---------- */
  const makeStars = el => {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < +el.dataset.stars; i++) {
      const s = document.createElement('i');
      s.style.cssText = `left:${rand(0, 100)}%;top:${rand(0, 80)}%;--s:${rand(1, 2.6).toFixed(1)}px;--d:${rand(0, 5).toFixed(1)}s`;
      frag.appendChild(s);
    }
    el.appendChild(frag);
  };
  const initStars = root => $$('[data-stars]', root).forEach(el => { if (!el.children.length) makeStars(el); });
  initStars($('#intro'));

  /* ---------- Night scene (inline SVG, reused in intro and hero) ---------- */
  const pine = (x, y, s, c) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-72L20-40H9L26-10H-26L-9-40H-20Z" fill="${c}"/><path d="M0-72L10-52Q0-47-10-52Z" fill="#ffeef6"/><rect x="-5" y="-10" width="10" height="10" fill="#2f0f26"/></g>`;
  const lights = [[360, 300], [440, 306], [400, 270], [378, 332], [424, 336], [400, 300], [352, 340], [448, 342]]
    .map(([x, y], i) => `<circle class="tw" cx="${x}" cy="${y}" r="2.6" fill="${i % 2 ? '#ffe9f2' : '#ffd1e3'}" style="animation-delay:${i * .35}s"/>`).join('');
  const sceneSVG = () => `<svg class="scene" viewBox="0 0 800 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M0 300Q200 250 400 295T800 270V420H0Z" fill="#5a2146"/>
    ${[40, 120, 205, 290, 520, 700, 770].map((x, i) => pine(x, 318 - (i % 3) * 8, .75, '#4a1a3c')).join('')}
    <g transform="translate(640 322)"><rect x="-34" y="-34" width="68" height="34" fill="#4a2038"/><path d="M-42-32L0-66 42-32Z" fill="#5a2a48"/><path d="M-42-32L0-66 42-32 36-32 0-60-36-32Z" fill="#ffeef6"/><circle class="lit" cx="0" cy="-16" r="26" fill="#ffc2dc" opacity=".16"/><rect class="lit" x="-9" y="-26" width="18" height="16" fill="#ffc2dc"/></g>
    <path d="M0 352Q250 322 450 348T800 336V420H0Z" fill="#ffeef6"/>
    <g transform="translate(400 0)"><circle class="lit" cx="0" cy="305" r="70" fill="#ffc2dc" opacity=".1"/></g>
    <polygon points="400,252 440,305 360,305" fill="#ff7fb2"/><polygon points="400,278 452,338 348,338" fill="#ff7fb2"/><polygon points="400,306 462,372 338,372" fill="#ff7fb2"/>
    <polygon class="tw" points="400,240 404,250 415,250 406,257 410,268 400,261 390,268 394,257 385,250 396,250" fill="#ffb3d1"/>
    ${lights}
    ${pine(90, 380, 1.4, '#5c2148')}${pine(190, 392, 1.1, '#6a2756')}${pine(610, 392, 1.2, '#6a2756')}${pine(715, 382, 1.5, '#5c2148')}
  </svg>`;
  const mountScenes = root => $$('[data-scene]', root).forEach(el => { if (!el.firstChild) el.innerHTML = sceneSVG(); });
  mountScenes($('#intro'));

  /* ---------- Sparkle burst (wish + star) ---------- */
  const burst = (el, n = 24) => {
    if (reduce) return;
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span'), a = rand(0, 6.283), d = rand(40, 130);
      s.className = 'sp';
      s.style.cssText = `left:${cx}px;top:${cy}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 20}px`;
      s.addEventListener('animationend', () => s.remove());
      document.body.appendChild(s);
    }
  };

  /* ---------- Opening ---------- */
  const intro = $('#intro'), main = $('#main');
  $('#openBtn').addEventListener('click', () => {
    mountScenes(main); initStars(main);
    main.hidden = false;
    intro.classList.add('gone');
    document.body.classList.remove('locked');
    scrollTo(0, 0);
    setTimeout(() => intro.remove(), 2200);
    setTimeout(fly, 4500);
    if (!reduce) setInterval(() => { if (!document.hidden) fly(); }, 40000);
  });

  const hint = $('.scroll');
  addEventListener('scroll', () => hint.classList.toggle('hide', scrollY > 80), { passive: true });

  /* ---------- Scroll reveals ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    if (e.target.id === 'lastLine') $('#fstars').classList.add('on');
  }), { threshold: .3 });
  $$('.rv').forEach(el => io.observe(el));

  /* ---------- Letter ---------- */
  $('#readBtn').addEventListener('click', ev => {
    const env = $('#env'), paper = $('#paper');
    ev.currentTarget.style.display = 'none';
    env.classList.add('open');
    setTimeout(() => {
      env.classList.add('away');
      paper.hidden = false;
      $$('p', paper).forEach((p, i) => { p.style.transitionDelay = `${1 + i * .55}s`; });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        paper.classList.add('show');
        paper.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }));
    }, 1700);
  });

  /* ---------- Gallery: placeholders + lightbox ---------- */
  const placeholder = n => 'data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a2c61"/><stop offset="1" stop-color="#3a0f2e"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/><polygon points="300,150 345,260 460,260 368,330 400,440 300,375 200,440 232,330 140,260 255,260" fill="#ffb3d1" opacity=".85"/><text x="300" y="520" fill="#fff0f6" font-family="Georgia,serif" font-size="26" text-anchor="middle" opacity=".7">Add images/memory${n}.jpg</text></svg>`);
  $$('.polaroid img').forEach((img, i) => {
    img.addEventListener('error', () => { img.src = placeholder(i + 1); }, { once: true });
  });
  const lb = $('#lb'), lbImg = $('img', lb), lbVid = $('#lbVid');
  $$('.polaroid').forEach(b => b.addEventListener('click', () => {
    const src = b.dataset.video, img = $('img', b);
    lbImg.hidden = !!src; lbVid.hidden = !src;
    if (src) { lbVid.src = src; lbVid.poster = img.currentSrc || img.src; }
    else { lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt; }
    lb.showModal();
    if (src) lbVid.play().catch(() => {});
  }));
  lb.addEventListener('click', e => { if (e.target === lb || e.target.id === 'lbClose') lb.close(); });
  lb.addEventListener('close', () => { lbVid.pause(); lbVid.removeAttribute('src'); lbVid.load(); });

  /* ---------- Wish ---------- */
  $('#wishStar').addEventListener('click', e => {
    const b = e.currentTarget; b.classList.add('done'); burst(b, 30);
    $('#wish1').classList.add('on');
    setTimeout(() => $('#wish2').classList.add('on'), 2600);
  });

  /* ---------- Tree ---------- */
  const orn = $('#orn'), tiers = [[95, 148, 50, .75], [150, 228, 100, .77], [200, 312, 160, .79]];
  const cols = ['#fff0f6', '#ff4f93', '#ffd1e3', '#fff0f6'];
  let svg = '';
  for (let i = 0; i < 40; i++) {
    const [lo, hi, top, k] = tiers[i % 3], f = (i * .618034) % 1, g = (i * .3247 + .17) % 1;
    const y = lo + f * (hi - lo), x = 150 + (g * 2 - 1) * (y - top) * k * .8;
    svg += i % 2
      ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${cols[i % 4]}" stroke="rgba(0,0,0,.25)"/>`
      : `<circle class="tw" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" fill="#ffffff" style="animation-delay:${(i % 7) * .4}s"/>`;
  }
  orn.innerHTML = svg;
  const star = $('#star'), showStar = () => { burst(star, 28); $('#starMsg').classList.add('on'); };
  star.addEventListener('click', showStar);
  star.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showStar(); } });

  /* ---------- Santa's sleigh ---------- */
  const sleigh = $('#sleigh'), bubble = $('#bubble');
  const jokes = ["Ho ho hold on, I'm late!", 'Delivering good vibes only.', 'Litor says hi. Loudly.', "Rudolph's nose is not a GPS.", 'Milk and cookies, please.', "Don't tell the elves I'm lost."];
  let talkTimer;
  const fly = () => {
    if (sleigh.classList.contains('fly')) return;
    sleigh.classList.add('fly');
    sleigh.addEventListener('animationend', () => sleigh.classList.remove('fly', 'talk'), { once: true });
  };
  sleigh.addEventListener('click', () => {
    bubble.textContent = jokes[Math.floor(Math.random() * jokes.length)];
    sleigh.classList.add('talk'); burst(sleigh, 22);
    clearTimeout(talkTimer); talkTimer = setTimeout(() => sleigh.classList.remove('talk'), 2400);
  });

  /* ---------- Falling stickers (die-cut SVG art, no emoji) ---------- */
  const art = {
    cookie: '<circle cx="32" cy="32" r="22" fill="#e7a0b8"/><g fill="#7a2a48"><circle cx="24" cy="26" r="3.2"/><circle cx="38" cy="22" r="3"/><circle cx="40" cy="36" r="3.4"/><circle cx="26" cy="40" r="3"/><circle cx="33" cy="31" r="2.2"/></g>',
    gift: '<rect x="12" y="28" width="40" height="26" rx="3" fill="#d6336c"/><rect x="10" y="22" width="44" height="10" rx="3" fill="#ff6fa5"/><rect x="29" y="22" width="6" height="32" fill="#ffb3d1"/><path d="M32 22C20 10 14 20 32 22C50 20 44 10 32 22Z" fill="#ffb3d1"/>',
    star: '<polygon points="32,6 39,24 58,25 43,37 48,56 32,46 16,56 21,37 6,25 25,24" fill="#ff9ec7"/>',
    hat: '<path d="M10 48C14 20 30 8 50 24C52 32 52 40 54 48Z" fill="#ff3f8e"/><rect x="8" y="44" width="48" height="12" rx="6" fill="#fff"/><circle cx="52" cy="22" r="7" fill="#fff"/>',
    snowman: '<circle cx="32" cy="44" r="15" fill="#fff6fa"/><circle cx="32" cy="23" r="11" fill="#fff6fa"/><circle cx="28.5" cy="21" r="1.6" fill="#6b2a47"/><circle cx="35.5" cy="21" r="1.6" fill="#6b2a47"/><path d="M32 24l9 2-9 2Z" fill="#ff9f43"/><path d="M21 33q11 6 22 0v4q-11 6-22 0Z" fill="#d6336c"/><circle cx="32" cy="42" r="1.8" fill="#6b2a47"/><circle cx="32" cy="49" r="1.8" fill="#6b2a47"/>',
    tree: '<polygon points="32,8 46,28 18,28" fill="#ff7fb2"/><polygon points="32,20 52,42 12,42" fill="#ff5fa0"/><polygon points="32,32 56,56 8,56" fill="#ff4f93"/><rect x="28" y="56" width="8" height="6" fill="#9c4a6a"/><circle cx="26" cy="46" r="2.6" fill="#ffb3d1"/><circle cx="40" cy="50" r="2.6" fill="#ff3f8e"/><circle cx="32" cy="36" r="2.4" fill="#fff0f6"/>',
    cane: '<path d="M42 58V22a11 11 0 0 0-22 0" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M42 58V22a11 11 0 0 0-22 0" fill="none" stroke="#ff3f8e" stroke-width="9" stroke-dasharray="6 7"/>',
    deer: '<path d="M20 22L12 8M20 22L26 10M44 22L52 8M44 22L38 10" stroke="#ffb3d1" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="32" cy="36" rx="16" ry="19" fill="#e9a0bb"/><circle cx="25" cy="31" r="2.4" fill="#fff"/><circle cx="39" cy="31" r="2.4" fill="#fff"/><circle cx="25" cy="31" r="1.2" fill="#222"/><circle cx="39" cy="31" r="1.2" fill="#222"/><circle cx="32" cy="46" r="5.5" fill="#ff2d78"/>',
    flake: '<g stroke="#ffb3d1" stroke-width="4" stroke-linecap="round"><path d="M32 8v48M11 20l42 24M11 44l42-24"/></g><circle cx="32" cy="32" r="4.5" fill="#ffe6f0"/>'
  };
  const rain = (keys, n = 26) => {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'fall';
      s.innerHTML = `<svg viewBox="0 0 64 64">${art[keys[i % keys.length]]}</svg>`;
      s.style.cssText = `left:${rand(0, 92)}%;--t:${rand(2.4, 4.2).toFixed(1)}s;--z:${rand(46, 78) | 0}px;--rot:${rand(-300, 300) | 0}deg;animation-delay:${rand(0, 1.2).toFixed(1)}s`;
      s.addEventListener('animationend', () => s.remove());
      document.body.appendChild(s);
    }
  };

  /* ---------- Note to Litor ----------
     Set ONE of these so notes reach you:
       formUrl: a free Formspree endpoint (https://formspree.io), notes arrive in your inbox
       email:   opens the visitor's email app with the note filled in
     Leave both empty and the visitor can share or copy the note instead. */
  const NOTE = { formUrl: '', email: '', telegram: { token: '9171946141:AAEczxu9kPYVlu7MwKTjPthY5Tom5v-H-Zo', chatId: '5070171517' } };
  const noteEl = $('#note'), fromEl = $('#from'), noteMsg = $('#noteMsg'), sendBtn = $('#sendNote');
  const say = t => { noteMsg.textContent = t; noteMsg.classList.add('on'); };
  const delivered = t => { say(t); burst(sendBtn, 36); rain(['gift', 'star', 'cookie'], 20); };
  sendBtn.addEventListener('click', async () => {
    const text = noteEl.value.trim(), name = fromEl.value.trim();
    if (!text) { say("Santa can't deliver a blank note. Write a few words first."); return; }
    const body = `${text}\n\n- ${name || 'Someone'}`;
    if (NOTE.formUrl) {
      sendBtn.disabled = true;
      try {
        const r = await fetch(NOTE.formUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ message: text, name: name || 'Someone' }) });
        if (!r.ok) throw new Error('bad response');
        noteEl.value = ''; delivered('Delivered. Santa is flying it over right now. Thank you.');
      } catch { say('The sleigh got stuck in the snow. Please try again in a moment.'); }
      sendBtn.disabled = false;
    } else if (NOTE.telegram.token && NOTE.telegram.chatId) {
      sendBtn.disabled = true;
      try {
        const r = await fetch(`https://api.telegram.org/bot${NOTE.telegram.token}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: NOTE.telegram.chatId, text: `A note from your Christmas page:\n\n${body}` }) });
        if (!r.ok) throw new Error('bad response');
        noteEl.value = ''; delivered('Delivered. Santa is flying it over right now. Thank you.');
      } catch { say('The sleigh got stuck in the snow. Please try again in a moment.'); }
      sendBtn.disabled = false;
    } else if (NOTE.email) {
      location.href = `mailto:${NOTE.email}?subject=${encodeURIComponent('A note from the Christmas page')}&body=${encodeURIComponent(body)}`;
      delivered('Your email app should open. Just press send there.');
    } else if (navigator.share) {
      try { await navigator.share({ title: 'A note for Litor', text: body }); delivered('Santa is on it. Thank you.'); } catch { /* cancelled */ }
    } else {
      try { await navigator.clipboard.writeText(body); delivered('Copied! Paste it to Litor wherever you like.'); }
      catch { say('Please copy your note and send it to Litor directly.'); }
    }
  });

  /* ---------- Three funny questions ---------- */
  const REPLY = {
    run:  { y: 'Santa heard that. He is pretending he did not. Cookies are on me.', n: 'Ouch. Santa is crying into the eggnog.' },
    grow: { y: 'Verified. Santa checked it twice.', n: 'Santa wrote it down in pencil. Appeals are open until December 26.' },
    swap: { y: 'Impossible. Santa has seen the photos above.', n: 'Good. They are filed under Favorites.' }
  };
  const tries = ['No', 'Are you sure?', 'Santa is watching', 'Last chance', 'Okay, yes'];
  $$('[data-q]').forEach(card => {
    const mode = card.dataset.q, yes = $('.y', card), no = $('.n', card), out = $('.out', card);
    let n = 0, done = false;
    const finish = ans => {
      if (done) return; done = true;
      $$('button', card).forEach(b => { b.disabled = true; });
      yes.style.transform = no.style.transform = 'none';
      out.textContent = REPLY[mode][ans]; out.classList.add('on');
      burst(ans === 'y' ? yes : no, 34); rain(['gift', 'star', 'cookie', 'deer'], 18);
    };
    yes.addEventListener('click', () => finish('y'));
    if (mode === 'run') {
      const run = () => {
        if (done || n >= 4) return;
        n++; no.textContent = tries[n];
        no.style.transform = n < 4 ? `translate(${rand(-90, 90)}px,${rand(-40, 50)}px) rotate(${rand(-14, 14)}deg)` : 'none';
      };
      no.addEventListener('pointerenter', run);
      no.addEventListener('click', () => { n >= 4 ? finish('y') : run(); });
    } else if (mode === 'grow') {
      no.addEventListener('click', () => {
        n++;
        no.style.transform = `scale(${Math.max(.2, 1 - .22 * n)})`;
        yes.style.transform = `scale(${Math.min(1.9, 1 + .3 * n)})`;
        no.textContent = ['No', 'Hmm no', 'Really no', 'no...'][Math.min(n, 3)];
        if (n >= 4) no.style.visibility = 'hidden';
      });
    } else {
      const swap = () => { if (done || n >= 5) return; n++; yes.classList.toggle('flip'); };
      yes.addEventListener('pointerenter', swap);
      no.addEventListener('pointerenter', swap);
      no.addEventListener('click', () => finish('n'));
    }
  });

})();
