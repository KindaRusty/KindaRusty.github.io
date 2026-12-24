// Language switch, demo video sound, scroll reveal. No libraries.
const root = document.documentElement;
root.classList.add('js');

// The ticker needs its content twice to loop without a gap.
const row = document.querySelector('.ticker-row');
row.innerHTML += row.innerHTML;

// English sits in the HTML; Vietnamese in data-vi. The first switch keeps a copy of the English.
const texts = [...document.querySelectorAll('[data-vi]')];
const video = document.getElementById('demo');
function setLang(lang) {
  root.lang = lang;
  for (const el of texts) {
    if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
    el.innerHTML = lang === 'vi' ? el.dataset.vi : el.dataset.en;
  }
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === lang);
  document.title =
    lang === 'vi' ? 'Travel Animator: biến chuyến đi thành video bản đồ' : 'Travel Animator: turn your trip into a map video';
  // The demo video has its own Vietnamese export; swap it and keep the place in the video.
  const src = `assets/video/demo-${lang}.mp4`;
  if (video && !video.currentSrc.endsWith(src)) {
    const at = video.currentTime;
    video.poster = `assets/video/poster-${lang}.webp`;
    video.src = src;
    video.addEventListener('loadedmetadata', () => (video.currentTime = at), { once: true });
    video.play().catch(() => {});
  }
  sound.setAttribute('aria-label', lang === 'vi' ? (video.muted ? 'Bật tiếng' : 'Tắt tiếng') : video.muted ? 'Sound on' : 'Sound off');
  try {
    localStorage.setItem('site.lang', lang);
  } catch {}
}
const sound = document.querySelector('.sound');
sound.addEventListener('click', () => {
  video.muted = !video.muted;
  if (!video.muted) video.play().catch(() => {});
  sound.querySelector('use').setAttribute('href', video.muted ? '#i-mute' : '#i-sound');
  sound.setAttribute('aria-pressed', !video.muted);
  setLang(root.lang === 'vi' ? 'vi' : 'en');
});
for (const b of document.querySelectorAll('[data-lang]')) b.addEventListener('click', () => setLang(b.dataset.lang));
setLang(root.lang === 'vi' ? 'vi' : 'en');

// Pause the demo while it is off screen, to spare phones.
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => (e.isIntersecting ? video.play().catch(() => {}) : video.pause())).observe(video);
  const seen = new IntersectionObserver(
    list => {
      for (const e of list)
        if (e.isIntersecting) {
          e.target.classList.add('in');
          seen.unobserve(e.target);
        }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  // Siblings come in one after another.
  for (const el of document.querySelectorAll('.reveal')) {
    const i = [...el.parentElement.children].filter(c => c.classList.contains('reveal')).indexOf(el);
    el.style.setProperty('--d', `${Math.min(i, 5) * 0.08}s`);
    seen.observe(el);
  }
} else for (const el of document.querySelectorAll('.reveal')) el.classList.add('in');

// The dotted route stretches with the page; give the plane the same stretched path.
const stage = document.querySelector('.hero-stage');
const numbers = document.querySelector('.route path').getAttribute('d');
const fit = () => {
  let i = 0;
  const kx = stage.clientWidth / 520,
    ky = stage.clientHeight / 620;
  const d = numbers.replace(/[\d.]+/g, n => (n * (i++ % 2 ? ky : kx)).toFixed(1));
  document.querySelector('.plane').style.offsetPath = `path('${d}')`;
};
fit();
addEventListener('resize', fit);
