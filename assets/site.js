// Language switch, demo video sound, scroll reveal. No libraries.
const root = document.documentElement;
root.classList.add('js');

// The ticker needs its content twice to loop without a gap.
const row = document.querySelector('.ticker-row');
row.innerHTML += row.innerHTML;

// English sits in the HTML, the other languages in data-vi, data-ja and data-zh of the same element.
const PAGE = {
  en: { title: 'Travel Animator: turn your trip into a map video', sound: ['Sound on', 'Sound off'] },
  vi: { title: 'Travel Animator: biến chuyến đi thành video bản đồ', sound: ['Bật tiếng', 'Tắt tiếng'] },
  ja: { title: 'Travel Animator：旅の思い出を地図動画に', sound: ['音を出す', '音を消す'] },
  zh: { title: 'Travel Animator：把旅程变成地图视频', sound: ['打开声音', '关闭声音'] },
};
const texts = [...document.querySelectorAll('[data-vi]')];
for (const el of texts) el.dataset.en = el.innerHTML;
const video = document.getElementById('demo'),
  sound = document.querySelector('.sound');
const langNow = () => (PAGE[root.lang.slice(0, 2)] ? root.lang.slice(0, 2) : 'en');
const nameSound = () => sound.setAttribute('aria-label', PAGE[langNow()].sound[video.muted ? 0 : 1]);
function setLang(lang) {
  root.lang = lang === 'zh' ? 'zh-Hans' : lang;
  for (const el of texts) el.innerHTML = el.dataset[lang];
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === lang);
  document.title = PAGE[lang].title;
  nameSound();
  // Each language has its own export of the demo; swap it and keep the place in the video.
  const src = `assets/video/demo-${lang}.mp4`;
  if (video.getAttribute('src') !== src) {
    const at = video.currentTime;
    video.poster = `assets/video/poster-${lang}.webp`;
    video.src = src;
    video.addEventListener('loadedmetadata', () => (video.currentTime = at), { once: true });
    video.play().catch(() => {});
  }
}
sound.addEventListener('click', () => {
  video.muted = !video.muted;
  if (!video.muted) video.play().catch(() => {});
  sound.querySelector('use').setAttribute('href', video.muted ? '#i-mute' : '#i-sound');
  sound.setAttribute('aria-pressed', !video.muted);
  nameSound();
});
for (const b of document.querySelectorAll('[data-lang]'))
  b.addEventListener('click', () => {
    setLang(b.dataset.lang);
    try {
      localStorage.setItem('site.lang', b.dataset.lang);
    } catch {}
  });
setLang(langNow());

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
