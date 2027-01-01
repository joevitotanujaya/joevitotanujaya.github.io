{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kursor = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Scroll lembut, hanya untuk mouse dan trackpad */
  let lenis = null;
  if (!tenang && kursor && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09 });
    const jalan = t => { lenis.raf(t); requestAnimationFrame(jalan); };
    requestAnimationFrame(jalan);
  }
  /* Di HP: scroll ke bagian yang dipilih, lalu luruskan kalau berhenti sebelum sampai */
  const tuju = el => {
    const jarak = el.matches('footer') ? 0 : 40;
    const posisi = () => Math.round(Math.min(el.getBoundingClientRect().top + scrollY - jarak, document.documentElement.scrollHeight - innerHeight));
    let batal = false, lalu = -9, n = 0;
    const stop = () => { batal = true; };
    ['touchstart', 'wheel', 'keydown'].forEach(j => addEventListener(j, stop, { once: true, passive: true }));
    scrollTo({ top: posisi(), behavior: tenang ? 'auto' : 'smooth' });
    const cek = setInterval(() => {
      if (batal || ++n > 30) return clearInterval(cek);
      if (Math.abs(scrollY - lalu) < 1) {
        if (Math.abs(posisi() - scrollY) < 3) return clearInterval(cek);
        scrollTo({ top: posisi(), behavior: 'auto' });
      }
      lalu = scrollY;
    }, 200);
  };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const tujuan = $(a.getAttribute('href'));
    if (!tujuan) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(tujuan, { offset: -40, duration: 1.5 });
    else tuju(tujuan);
  }));

  /* Huruf nama naik satu per satu */
  let urut = 0;
  $$('h1 .w').forEach(w => {
    w.innerHTML = [...w.textContent].map(h => `<span class="h" style="--i:${urut++}">${h}</span>`).join('');
  });

  /* Titik: melayang di pembuka, tersusun jadi grafik di proyek bank digital */
  const acak = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const halus = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const lapisan = (wadah, kanvas, buat, letak) => {
    const ctx = kanvas.getContext('2d');
    let L = 0, T = 0, titik = [], tampak = false, mx = -999, my = -999;
    const gambar = t => {
      ctx.clearRect(0, 0, L, T);
      for (const d of titik) {
        const o = letak(d, t, L, T);
        const dx = o.x - mx, dy = o.y - my, j = Math.hypot(dx, dy), s = j < 110 && j > 0 ? (1 - j / 110) ** 2 * 34 : 0;
        d.sx = (d.sx || 0) + ((s ? dx / j * s : 0) - (d.sx || 0)) * .08; d.sy = (d.sy || 0) + ((s ? dy / j * s : 0) - (d.sy || 0)) * .08;
        ctx.beginPath(); ctx.arc(o.x + d.sx, o.y + d.sy, d.r, 0, 6.29);
        ctx.fillStyle = d.biru ? '#a5c8f0' : '#f3ede2'; ctx.globalAlpha = o.a; ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const susun = () => {
      const h = wadah.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      L = h.width; T = h.height; kanvas.width = L * dpr; kanvas.height = T * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); titik = buat(L, T, h); gambar(performance.now());
    };
    susun();
    const ukur = new ResizeObserver(susun); ukur.observe(wadah);
    if (document.fonts) document.fonts.ready.then(susun);
    if (tenang) return;
    const lihat = new IntersectionObserver(([e]) => { tampak = e.isIntersecting; }); lihat.observe(wadah);
    const putar = t => { if (tampak) gambar(t); requestAnimationFrame(putar); }; requestAnimationFrame(putar);
    if (kursor) {
      wadah.addEventListener('pointermove', e => { const h = wadah.getBoundingClientRect(); mx = e.clientX - h.left; my = e.clientY - h.top; });
      wadah.addEventListener('pointerleave', () => { mx = my = -999; });
    }
  };

  lapisan($('.hero'), $('#titik'),
    (L, T) => Array.from({ length: Math.round(Math.min(130, L * T / 7000)) }, (_, i) => {
      const n = i + 1, dekat = acak(n + 50);
      return { ax: acak(n) * L, ay: acak(n + 400) * T, f: acak(n + 800) * 6.28, r: .8 + dekat * 1.7, v: 3 + dekat * 7, a: .22 + dekat * .5, biru: acak(n + 90) > .55 };
    }),
    (d, t, L, T) => {
      const w = tenang ? 0 : t / 1000;
      return { x: d.ax + Math.sin(w / 6 + d.f) * 26, y: ((d.ay - w * d.v) % (T + 20) + T + 20) % (T + 20) - 10, a: d.a };
    });

  const plot = $('#plot');
  let mulai = 0;
  lapisan($('.sebar'), $('#titik151'),
    (L, T, h) => {
      const semua = [];
      $$('#plot > div').forEach((kol, k) => {
        const r = kol.getBoundingClientRect(), y0 = $('b', kol).getBoundingClientRect().top - h.top - 12;
        const per = r.width > 90 ? 8 : 6, jarak = Math.min((r.width - 4) / per, 13), x0 = r.left - h.left + (r.width - jarak * (per - 1)) / 2;
        for (let i = 0; i < +kol.dataset.n; i++) {
          const n = semua.length + 1;
          semua.push({ tx: x0 + (i % per) * jarak, ty: y0 - Math.floor(i / per) * jarak, ax: acak(n) * L, ay: acak(n + 400) * T, f: acak(n + 800) * 6.28, tunda: acak(n + 1200) * 800 + k * 130, r: Math.min(jarak * .31, 3.6), biru: k === 0 });
        }
      });
      return semua;
    },
    (d, t) => {
      const p = tenang ? 1 : mulai ? halus(Math.min(Math.max((t - mulai - d.tunda) / 1900, 0), 1)) : 0, g = 1 - p;
      const x = d.ax + Math.sin(t / 2600 + d.f) * 14, y = d.ay + Math.cos(t / 3100 + d.f) * 14;
      return { x: x * g + d.tx * p, y: y * g + d.ty * p, a: .3 + .7 * p };
    });
  const lihatPlot = new IntersectionObserver(([e]) => { if (e.isIntersecting) { mulai = performance.now() + 200; lihatPlot.disconnect(); } }, { threshold: .55 });
  lihatPlot.observe(plot);

  /* Baca detail */
  $$('.buka').forEach(b => b.addEventListener('click', () => {
    const buka = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', buka); b.textContent = buka ? 'Tutup detail' : 'Baca detail';
    document.getElementById(b.getAttribute('aria-controls')).classList.toggle('buka-isi', buka);
  }));

  /* Nama dan gambar bergeser pelan mengikuti scroll */
  if (!tenang) {
    const kata = $$('h1 .w'), gbr = $$('.gbr, .hp');
    let antre = false;
    const geser = () => {
      antre = false;
      const y = scrollY, v = innerHeight;
      if (y < v * 1.3 && innerWidth > 900) kata.forEach(w => { w.style.transform = `translateX(${y * w.dataset.geser}px)`; });
      gbr.forEach(g => {
        const r = g.getBoundingClientRect();
        if (r.top < v && r.bottom > 0) g.style.setProperty('--k', Math.min(Math.max((v - r.top) / (v * .8), 0), 1).toFixed(3));
      });
    };
    addEventListener('scroll', () => { if (!antre) { antre = true; requestAnimationFrame(geser); } }, { passive: true });
    geser();
  }

  /* Bagian muncul saat terlihat */
  if (!tenang) {
    const muncul = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.remove('siap');
      muncul.unobserve(e.target);
    }), { threshold: .2 });
    $$('.rv').forEach(el => { el.classList.add('siap'); muncul.observe(el); });
  }
  /* Video demo: di HP dibuka layar penuh supaya teks chat terbaca */
  const film = $('#film'), video = $('video', film), putar = $('#putar');
  putar.addEventListener('click', () => {
    film.classList.add('jalan');
    video.controls = true;
    const main = video.play();
    if (main) main.catch(() => {});
    if (!kursor && innerWidth < 900) {
      if (video.requestFullscreen) video.requestFullscreen()
        .then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'))
        .catch(() => {});
      else if (video.webkitEnterFullscreen) video.addEventListener('loadedmetadata', () => { try { video.webkitEnterFullscreen(); } catch (e) {} }, { once: true });
    }
    video.focus({ preventScroll: true });
  });
  video.addEventListener('ended', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    video.controls = false; video.load(); film.classList.remove('jalan');
  });

  /* Menu kiri menandai bagian yang sedang dibaca */
  const menu = $$('.sisi a');
  const baca = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) menu.forEach(a => a.classList.toggle('aktif', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-35% 0px -60% 0px' });
  $$('main section, footer').forEach(s => baca.observe(s));

  /* Tombol sedikit mengikuti kursor */
  if (kursor && !tenang) $$('.mag').forEach(b => {
    const isi = $('span', b);
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      b.style.transform = `translate(${x * .22}px,${y * .3}px)`; isi.style.transform = `translate(${x * .1}px,${y * .14}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = isi.style.transform = ''; });
  });

  /* Salin email */
  const salin = $('#salin'), teks = $('span', salin);
  let waktu;
  salin.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText('joevito18@gmail.com'); } catch { ok = false; }
    teks.textContent = ok ? 'Email tersalin' : 'Tekan lama email untuk menyalin';
    clearTimeout(waktu); waktu = setTimeout(() => { teks.textContent = 'Salin email'; }, 2500);
  });
}
