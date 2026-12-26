// Language switch, demo video sound, scroll reveal. No libraries.
const root = document.documentElement;
root.classList.add('js');

// The ticker needs its content twice to loop without a gap.
const row = document.querySelector('.ticker-row');
row.innerHTML += row.innerHTML;

// The first page speaks the language of the browser: English sits in the HTML, the others in data-vi, data-ja and
// data-zh of the same element. /vi/, /ja/ and /zh/ (made by tools/pages.mjs) hold one language and change nothing here.
const PAGE = {
  en: { title: document.title, sound: ['Sound on', 'Sound off'] },
  vi: {
    title: 'Làm video bản đồ du lịch miễn phí, không logo | Travel Animator',
    sound: ['Bật tiếng', 'Tắt tiếng'],
  },
  ja: { title: '旅行の地図動画を無料で作成、ロゴなし | Travel Animator', sound: ['音を出す', '音を消す'] },
  zh: { title: '免费制作旅行地图视频，无水印 | Travel Animator', sound: ['打开声音', '关闭声音'] },
};
const texts = [...document.querySelectorAll('[data-vi]')];
for (const el of texts) el.dataset.en = el.innerHTML;
// Names of pictures and controls; the sound button has its own (nameSound).
const named = ['alt', 'aria-label'].flatMap(name =>
  [...document.querySelectorAll(`[data-vi-${name}]:not(.sound)`)].map(el => ({ el, name, en: el.getAttribute(name) })),
);
const video = document.getElementById('demo'),
  sound = document.querySelector('.sound'),
  tour = document.getElementById('tour-video');
const langNow = () => (PAGE[root.lang.slice(0, 2)] ? root.lang.slice(0, 2) : 'en');
const nameSound = () => sound.setAttribute('aria-label', PAGE[langNow()].sound[video.muted ? 0 : 1]);
function setLang(lang) {
  root.lang = lang === 'zh' ? 'zh-Hans' : lang;
  for (const el of texts) el.innerHTML = el.dataset[lang];
  for (const { el, name, en } of named)
    el.setAttribute(name, lang === 'en' ? en : el.getAttribute(`data-${lang}-${name}`));
  for (const b of document.querySelectorAll('[data-lang]'))
    b.toggleAttribute('aria-current', b.dataset.lang === lang);
  if (texts.length) document.title = PAGE[lang].title;
  nameSound();
  // Each language has its own export of the demo; swap it and keep the place in the video.
  const src = `/assets/video/demo-${lang}.mp4`;
  if (video.getAttribute('src') !== src) {
    const at = video.currentTime;
    video.poster = `/assets/video/poster-${lang}.webp`;
    video.src = src;
    video.addEventListener('loadedmetadata', () => (video.currentTime = at), { once: true });
    video.play().catch(() => {});
  }
  // The tour exists in Vietnamese and in English.
  const film = `/assets/video/tour-${lang === 'vi' ? 'vi' : 'en'}`;
  if (tour.getAttribute('src') !== film + '.mp4') {
    tour.poster = film + '.webp';
    tour.src = film + '.mp4';
  }
}
sound.addEventListener('click', () => {
  video.muted = !video.muted;
  if (!video.muted) {
    video.play().catch(() => {});
    tune.pause();
    showTune(null);
    tour.pause();
  }
  sound.querySelector('use').setAttribute('href', video.muted ? '#i-mute' : '#i-sound');
  sound.setAttribute('aria-pressed', !video.muted);
  nameSound();
});
// The tunes of the app, one at a time; the demo falls silent meanwhile.
const tune = new Audio();
const tunes = [...document.querySelectorAll('[data-tune]')];
const showTune = on => tunes.forEach(b => b.setAttribute('aria-pressed', b === on));
tune.addEventListener('ended', () => showTune(null));
for (const b of tunes)
  b.addEventListener('click', () => {
    if (b.getAttribute('aria-pressed') === 'true') {
      tune.pause();
      return showTune(null);
    }
    if (!video.muted) sound.click();
    tour.pause();
    tune.src = `/assets/audio/${b.dataset.tune}.m4a`;
    tune.play().catch(() => showTune(null));
    showTune(b);
  });
// The tour: a press on a line jumps to that part. It is the only thing heard while it plays.
const cues = [...document.querySelectorAll('[data-at]')];
tour.addEventListener('play', () => {
  if (!video.muted) sound.click();
  tune.pause();
  showTune(null);
});
tour.addEventListener('timeupdate', () => {
  const now = tour.currentTime && cues.findLast(b => tour.currentTime >= +b.dataset.at - 0.1);
  for (const b of cues) b.toggleAttribute('aria-current', b === now);
});
for (const b of cues)
  b.addEventListener('click', () => {
    const jump = () => (tour.currentTime = +b.dataset.at);
    if (tour.readyState) jump();
    else tour.addEventListener('loadedmetadata', jump, { once: true });
    tour.play().catch(() => {});
    tour.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
for (const b of document.querySelectorAll('[data-lang]'))
  b.addEventListener('click', () => {
    try {
      localStorage.setItem('site.lang', b.dataset.lang);
    } catch {}
  });
setLang(langNow());

// Pause the demo while it is off screen, to spare phones.
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([e]) =>
    e.isIntersecting ? video.play().catch(() => {}) : video.pause(),
  ).observe(video);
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
