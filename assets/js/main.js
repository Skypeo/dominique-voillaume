/* ============================================================
   VOILLAUME — Motion driven JS (GSAP + ScrollTrigger)
   ============================================================ */

(function(){
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Lenis désactivé — scroll natif pour stabilité avec les pin sections */

  /* ---------- Nav scroll : solid + hide on down / show on up ---------- */
  const nav = document.querySelector('.nav');
  const isHero = document.body.classList.contains('has-hero');
  let lastY = 0;
  const onScroll = () => {
    const y = window.scrollY;
    if (!nav) return;
    if (y > 200 && y > lastY) nav.classList.add('is-hidden');
    else nav.classList.remove('is-hidden');
    // Solid background after passing the hero (~80% of viewport)
    if (!isHero || y > window.innerHeight * 0.8) nav.classList.add('is-solid');
    else nav.classList.remove('is-solid');
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive:true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const burger = document.querySelector('.nav__burger');
  const mobi = document.querySelector('.mobi');
  if (burger && mobi){
    burger.addEventListener('click', () => {
      burger.classList.toggle('is-open');
      mobi.classList.toggle('is-open');
      document.body.style.overflow = mobi.classList.contains('is-open') ? 'hidden' : '';
    });
    mobi.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      burger.classList.remove('is-open');
      mobi.classList.remove('is-open');
      document.body.style.overflow = '';
    }));
  }

  /* ---------- Sticker SVG curved text ---------- */
  document.querySelectorAll('.sticker[data-text]').forEach(el => {
    const text = el.dataset.text;
    el.innerHTML = `
      <svg viewBox="0 0 165 165">
        <defs><path id="circ-${Math.random().toString(36).slice(2,8)}" d="M 82.5,82.5 m -64,0 a 64,64 0 1,1 128,0 a 64,64 0 1,1 -128,0"/></defs>
        <text><textPath href="#${el.querySelector('defs path').id}" startOffset="0">${text} · ${text} · </textPath></text>
      </svg>
      <span class="sticker__core">${el.dataset.core || ''}</span>
    `;
  });

  if (reduce) return;

  /* ---------- GSAP setup ---------- */
  if (typeof gsap === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- HERO TITLE — split words (HTML-safe) ---------- */
  function splitWords(line){
    const nodes = Array.from(line.childNodes);
    line.innerHTML = '';
    const words = [];
    nodes.forEach(node => {
      if (node.nodeType === 3){
        const parts = node.textContent.split(/(\s+)/);
        parts.forEach(p => {
          if (!p) return;
          if (/^\s+$/.test(p)){
            line.appendChild(document.createTextNode(p));
          } else {
            const w = document.createElement('span');
            w.className = 'word';
            w.textContent = p;
            line.appendChild(w);
            words.push(w);
          }
        });
      } else if (node.nodeType === 1){
        // élément (ex: <span class="accent">) — on le wrap dans .word
        const w = document.createElement('span');
        w.className = 'word';
        w.appendChild(node);
        line.appendChild(w);
        words.push(w);
      }
    });
    return words;
  }

  document.querySelectorAll('[data-split]').forEach(el => {
    const allWords = [];
    el.querySelectorAll('.line').forEach(line => {
      allWords.push(...splitWords(line));
    });
    gsap.set(allWords, { yPercent: 115, rotation: 5 });
    gsap.to(allWords, {
      yPercent: 0, rotation: 0,
      duration: 1.2, ease: "power4.out",
      stagger: 0.07, delay: 0.15
    });
  });

  /* ---------- Reveal up ---------- */
  gsap.utils.toArray('.r-up').forEach(el => {
    gsap.to(el, {
      opacity: 1, y: 0,
      duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%" }
    });
  });

  /* ---------- Reveal clip (rideau qui s'ouvre) ---------- */
  gsap.utils.toArray('.r-clip').forEach(el => {
    gsap.to(el, {
      clipPath: "inset(0 0 0% 0)",
      duration: 1.4, ease: "power4.out",
      scrollTrigger: { trigger: el, start: "top 85%" }
    });
  });

  /* ---------- Reveal fade ---------- */
  gsap.utils.toArray('.r-fade').forEach(el => {
    gsap.to(el, {
      opacity: 1, duration: 1.2, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 90%" }
    });
  });

  /* ---------- Reveal scale ---------- */
  gsap.utils.toArray('.r-scale').forEach(el => {
    gsap.to(el, {
      opacity: 1, scale: 1,
      duration: 1.1, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%" }
    });
  });

  /* ---------- Counter rolling digits ---------- */
  gsap.utils.toArray('[data-count]').forEach(el => {
    const target = parseFloat(el.dataset.count);
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target,
      duration: 2.2, ease: "power2.out",
      scrollTrigger: { trigger: el, start: "top 85%" },
      onUpdate: () => {
        el.textContent = Math.round(obj.v).toLocaleString('fr-FR');
      }
    });
  });

  /* ---------- Parallax images ---------- */
  gsap.utils.toArray('[data-parallax]').forEach(el => {
    const speed = parseFloat(el.dataset.parallax) || .15;
    gsap.to(el, {
      yPercent: -speed * 100,
      ease: "none",
      scrollTrigger: {
        trigger: el.closest('.svc, .hero__visual, .intro__media, .phero__visual, .gallery figure, section') || el,
        start: "top bottom",
        end: "bottom top",
        scrub: true
      }
    });
  });

  /* ---------- Marquee speed adjust on scroll ---------- */
  document.querySelectorAll('.marquee__inner').forEach(m => {
    let dir = 1;
    let last = 0;
    ScrollTrigger.create({
      trigger: m.closest('.marquee'),
      start: "top bottom",
      end: "bottom top",
      onUpdate: self => {
        const v = self.getVelocity();
        if (Math.abs(v) > 100) {
          gsap.to(m, { skewX: v > 0 ? -8 : 8, duration:.4, ease:"power2.out", overwrite:"auto" });
          gsap.to(m, { skewX: 0, duration:.8, ease:"power3.out", delay:.4, overwrite:"auto" });
        }
      }
    });
  });

  /* ---------- Foot big text reveal ---------- */
  const big = document.querySelector('.foot__big');
  if (big){
    gsap.from(big, {
      yPercent: 30, opacity: 0, duration: 1.4, ease: "power3.out",
      scrollTrigger: { trigger: big, start: "top 95%" }
    });
  }

  /* ---------- Custom cursor (desktop only) ---------- */
  if (window.matchMedia('(pointer:fine)').matches){
    const cur = document.createElement('div');
    cur.className = 'cursor';
    cur.innerHTML = '<span></span>';
    document.body.appendChild(cur);
    let x = 0, y = 0, tx = 0, ty = 0;
    window.addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; });
    gsap.ticker.add(() => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      cur.style.transform = `translate(${x}px,${y}px)`;
    });
    document.querySelectorAll('a, button, .svc, .cert, .zones__list a, .gallery figure').forEach(el => {
      el.addEventListener('mouseenter', () => cur.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cur.classList.remove('is-hover'));
    });
  }

  /* ---------- Magnetic buttons ---------- */
  document.querySelectorAll('.btn, .nav__cta').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      const mx = e.clientX - r.left - r.width/2;
      const my = e.clientY - r.top - r.height/2;
      gsap.to(btn, { x: mx*0.25, y: my*0.35, duration:.5, ease:"power3.out" });
    });
    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration:.7, ease:"elastic.out(1,.4)" });
    });
  });

  /* ---------- Hero bg : scale + parallax ---------- */
  const hbg = document.querySelector('.hero__bg img');
  if (hbg){
    gsap.fromTo(hbg,
      { scale: 1.06, yPercent: 0 },
      {
        scale: 1.18, yPercent: -8, ease: "none",
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      }
    );
  }

  /* ---------- Section titles : split lines & reveal ---------- */
  gsap.utils.toArray('.section__title').forEach(title => {
    if (title.dataset.scrollSplit === 'no') return;
    const wrapInner = document.createElement('span');
    wrapInner.style.display = 'inline-block';
    wrapInner.style.willChange = 'transform';
    while (title.firstChild) wrapInner.appendChild(title.firstChild);
    const outer = document.createElement('span');
    outer.style.display = 'block';
    outer.style.overflow = 'hidden';
    outer.style.lineHeight = '0.95';
    outer.style.paddingBottom = '.05em';
    outer.appendChild(wrapInner);
    title.appendChild(outer);
    gsap.fromTo(wrapInner,
      { yPercent: 120, rotation: 4 },
      {
        yPercent: 0, rotation: 0,
        duration: 1.3, ease: "power4.out",
        scrollTrigger: { trigger: title, start: 'top 88%' }
      }
    );
  });

  /* ---------- Services : stagger reveal with rotation ---------- */
  gsap.utils.toArray('.services .svc').forEach((svc, i) => {
    gsap.fromTo(svc,
      { y: 80, opacity: 0, rotation: i % 2 ? 1.5 : -1.5 },
      {
        y: 0, opacity: 1, rotation: 0,
        duration: 1.1, ease: "power3.out",
        delay: (i % 2) * 0.12,
        scrollTrigger: { trigger: svc, start: 'top 88%' }
      }
    );
  });

  /* ---------- Process steps stagger ---------- */
  gsap.utils.toArray('.process').forEach(p => {
    const steps = p.querySelectorAll('.process__step');
    gsap.fromTo(steps,
      { y: 60, opacity: 0 },
      {
        y: 0, opacity: 1,
        duration: 1, ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: p, start: 'top 80%' }
      }
    );
  });

  /* ---------- Certs stagger ---------- */
  gsap.utils.toArray('.certs').forEach(c => {
    const cards = c.querySelectorAll('.cert');
    gsap.fromTo(cards,
      { y: 60, opacity: 0, scale: .94 },
      {
        y: 0, opacity: 1, scale: 1,
        duration: .9, ease: "power3.out",
        stagger: 0.1,
        scrollTrigger: { trigger: c, start: 'top 85%' }
      }
    );
  });

  /* ---------- Zones list lines reveal ---------- */
  gsap.utils.toArray('.zones__list').forEach(list => {
    const items = list.querySelectorAll('a');
    gsap.fromTo(items,
      { y: 30, opacity: 0 },
      {
        y: 0, opacity: 1,
        duration: .7, ease: "power2.out",
        stagger: 0.04,
        scrollTrigger: { trigger: list, start: 'top 85%' }
      }
    );
  });

  /* ---------- Marquee parallax X ---------- */
  document.querySelectorAll('.marquee__inner').forEach(m => {
    gsap.to(m, {
      x: '-15%',
      ease: 'none',
      scrollTrigger: {
        trigger: m.closest('.marquee'),
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1
      }
    });
  });

  /* ---------- MACHINERY — pelleteuse animée pinned ---------- */
  const machinery = document.querySelector('.machinery');
  if (machinery){
    // Continuous track wheels rotation
    gsap.to('.tracks .wheel', {
      rotation: 360,
      duration: 1.6,
      repeat: -1,
      ease: 'none',
      transformOrigin: '50% 50%'
    });

    // Continuous dust drift
    gsap.utils.toArray('.dust circle').forEach((d, i) => {
      gsap.to(d, {
        y: '-=' + (8 + i*2),
        x: '+=' + (i % 2 ? 4 : -4),
        duration: 2 + i*.3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
    });

    const steps = machinery.querySelectorAll('.step');
    const bar = machinery.querySelector('.machinery__progress .bar i');

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '.machinery',
        start: 'top top',
        end: '+=2200',
        pin: '.machinery__stage',
        scrub: 1,
        anticipatePin: 1,
        onUpdate: self => {
          if (bar) bar.style.width = (self.progress*100).toFixed(1) + '%';
          const idx = Math.min(steps.length - 1, Math.floor(self.progress * steps.length));
          steps.forEach((s,i) => s.classList.toggle('is-active', i <= idx));
        }
      }
    });

    // 1. Excavator drives in from left
    tl.fromTo('.exc',
      { x: -350 },
      { x: 0, ease: 'power1.inOut', duration: 1.4 },
      0
    );

    // Set SVG transform origins (pivot points)
    gsap.set('.boom',   { svgOrigin: '290 240' });
    gsap.set('.stick',  { svgOrigin: '445 243' });
    gsap.set('.bucket', { svgOrigin: '545 245' });

    // 2. Boom lowers
    tl.fromTo('.boom',
      { rotation: 12 },
      { rotation: -22, ease: 'power2.inOut', duration: 1.6 },
      0.6
    );

    // 3. Stick extends
    tl.fromTo('.stick',
      { rotation: -12 },
      { rotation: 32, ease: 'power2.inOut', duration: 1.6 },
      0.9
    );

    // 4. Bucket scoops
    tl.fromTo('.bucket',
      { rotation: 5 },
      { rotation: -55, ease: 'power2.inOut', duration: 1.4 },
      1.4
    );

    // 5. Body shake (impact)
    tl.to('.exc', {
      keyframes: [
        { x: -3, duration: 0.05 },
        { x: 3, duration: 0.05 },
        { x: -2, duration: 0.05 },
        { x: 0, duration: 0.05 }
      ]
    }, 2.0);

    // 6. Rubble appears
    tl.fromTo('.rubble > *',
      { opacity: 0, y: -40, scale: 0.4, rotation: 0 },
      { opacity: 1, y: 0, scale: 1, rotation: (i) => (i % 2 ? 8 : -8), stagger: 0.04, duration: 0.8, ease: 'power3.out' },
      2.0
    );

    // 7. Dust burst
    tl.fromTo('.dust',
      { opacity: 0 },
      { opacity: 1, duration: 0.5 },
      2.0
    );
  }

  /* ---------- HSCROLL — horizontal pinned panels ---------- */
  const hscroll = document.querySelector('.hscroll');
  if (hscroll){
    const panels = hscroll.querySelector('.hscroll__panels');
    if (panels){
      const getDist = () => Math.max(0, panels.scrollWidth - window.innerWidth + 80);
      gsap.to(panels, {
        x: () => -getDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: '.hscroll__pin',
          start: 'top top',
          end: () => '+=' + getDist(),
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          anticipatePin: 1
        }
      });
    }
  }

  /* ---------- Feat sections — reveal media + body ---------- */
  gsap.utils.toArray('.feat').forEach(f => {
    const media = f.querySelector('.feat__media');
    const body = f.querySelector('.feat__body');
    const tl = gsap.timeline({
      scrollTrigger: { trigger: f, start: 'top 80%' }
    });
    if (media){
      tl.fromTo(media,
        { y: 60, opacity: 0, scale: .96 },
        { y: 0, opacity: 1, scale: 1, duration: 1.1, ease: 'power3.out' },
        0
      );
    }
    if (body){
      tl.fromTo(body,
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'power3.out' },
        0.15
      );
    }
  });
  // Parallax sur les images de feat
  gsap.utils.toArray('.feat__media img').forEach(img => {
    gsap.to(img, {
      yPercent: -8,
      ease: 'none',
      scrollTrigger: {
        trigger: img.closest('.feat'),
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
  });

  /* ---------- Gallery scale-in ---------- */
  gsap.utils.toArray('.gallery figure').forEach((fig, i) => {
    gsap.fromTo(fig,
      { scale: .85, opacity: 0 },
      {
        scale: 1, opacity: 1,
        duration: 1, ease: 'power3.out',
        delay: i * 0.06,
        scrollTrigger: { trigger: fig, start: 'top 90%' }
      }
    );
  });

  /* ---------- Year ---------- */
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- ScrollTrigger.refresh() après chargement images ---------- */
  window.addEventListener('load', () => {
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  });
  // Refresh on resize too (already handled by ScrollTrigger but force it)
  let resizeT;
  window.addEventListener('resize', () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => {
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    }, 200);
  });

})();
