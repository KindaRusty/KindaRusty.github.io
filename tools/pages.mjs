// Makes the pages of the other languages, so each has an address of its own that search engines can list:
//   node tools/pages.mjs
// index.html is the source: English text, the other languages in data-vi, data-ja and data-zh of the same element, and
// those of alt and aria-label in data-vi-alt, data-vi-aria-label and so on.
// The topic pages (/gpx-to-video/ and so on) come from tools/topics/, with the frame in tools/topics.mjs.
// Writes vi/index.html, ja/index.html, zh/index.html, the topic pages and sitemap.xml. Run it after every change of
// index.html, tools/topics, assets/site.css or assets/site.js.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { topics, topicPage, topicLinks } from './topics.mjs';

const root = path.resolve(import.meta.dirname, '..'),
  SITE = 'https://kindarusty.github.io';
const LANGS = {
  vi: {
    tag: 'vi',
    og: 'vi_VN',
    title: 'Làm video bản đồ du lịch miễn phí, không logo | Travel Animator',
    text: 'Biến chuyến đi thành video bản đồ cho TikTok, Reels, Shorts hay YouTube. Chọn ảnh, app tự vẽ đường đi, xuất MP4. Miễn phí, mã nguồn mở, chạy trên trình duyệt, Windows và Android. Không cần tài khoản, ảnh không bị tải lên đâu cả.',
    tour: 'Travel Animator trong một phút',
    about:
      'Chuyến đi từ Thượng Hải tới New York cho thấy app làm được gì: viết lịch trình, tạo chuyến đi từ ảnh, bộ kiểu, nhạc, ba khung hình, Bản đồ của tôi và xuất MP4.',
  },
  ja: {
    tag: 'ja',
    og: 'ja_JP',
    title: '旅行の地図動画を無料で作成、ロゴなし | Travel Animator',
    text: '旅の写真から、ルートが動く地図動画を作れます。TikTok、リール、ショート、YouTube に。ブラウザー、Windows、Android 対応の無料オープンソース。アカウントは不要で、写真は送信されません。',
    tour: '1分でわかる Travel Animator',
    about:
      '上海からニューヨークへの旅で、文章や写真からの旅の作成、テーマ、音楽、3つの画面の形、わたしの地図、MP4の書き出しを紹介します。',
  },
  zh: {
    tag: 'zh-Hans',
    og: 'zh_CN',
    title: '免费制作旅行地图视频，无水印 | Travel Animator',
    text: '把旅程变成地图动画视频，适合抖音、Reels、Shorts 和 YouTube。选好照片，自动画出路线，导出 MP4。免费开源，支持浏览器、Windows 和 Android。无需账号，照片不会上传。',
    tour: '一分钟看懂 Travel Animator',
    about: '从上海到纽约的旅程，展示用文字或照片生成行程、主题、音乐、三种画幅、我的地图和导出 MP4。',
  },
};
/** The path of a page: at('vi', 'gpx-to-video') is /vi/gpx-to-video/; without a name, the home page. */
const at = (lang, slug) => '/' + (lang === 'en' ? '' : lang + '/') + (slug ? slug + '/' : '');
const write = (to, html) => {
  fs.mkdirSync(path.join(root, to), { recursive: true });
  fs.writeFileSync(path.join(root, to, 'index.html'), html);
};

// Browsers keep the style and the script for ten minutes. A new address for every change stops a new page from
// meeting an old style.
const page = path.join(root, 'index.html'),
  old = fs.readFileSync(page, 'utf8');
const stamped = old.replace(/\/assets\/(site\.(?:css|js))(?:\?v=\w+)?"/g, (_, name) => {
  const text = fs.readFileSync(path.join(root, 'assets', name), 'utf8').replaceAll('\r\n', '\n');
  return `/assets/${name}?v=${crypto.createHash('sha256').update(text).digest('hex').slice(0, 8)}"`;
});
// The links to the topic pages, in all languages: single quotes inside the attributes of the other ones.
const other = Object.keys(LANGS).map(l => ` data-${l}="${topicLinks(l, at).replaceAll('"', "'")}"`);
const linked = stamped.replace(
  /<div id="topics"[^>]*>.*?<\/div>/s,
  () => `<div id="topics"${other.join('')}>${topicLinks('en', at)}</div>`,
);
if (linked !== old) fs.writeFileSync(page, linked);
const source = linked.replaceAll('\r\n', '\n');

const swap = (text, from, to) => {
  const parts = text.split(from);
  if (parts.length !== 2) throw new Error(`${parts.length - 1} times in index.html: ${from}`);
  return parts.join(to);
};
/** Replaces the content of every element that carries a translation, and drops the other languages. */
function translate(html, lang) {
  const open = /<(\w+)((?:\s+[\w-]+(?:="[^"]*")?)*)\s*>/g;
  let out = '',
    at = 0;
  for (let m; (m = open.exec(html)); ) {
    const [all, tag, attributes] = m,
      text = new RegExp(`\\sdata-${lang}="([^"]*)"`).exec(attributes)?.[1];
    if (text === undefined) continue;
    // The end tag that belongs to it.
    const same = new RegExp(`<(/?)${tag}\\b`, 'g');
    same.lastIndex = m.index + all.length;
    let depth = 1,
      end;
    while (depth) {
      end = same.exec(html);
      if (!end) throw new Error('no end tag: ' + all.slice(0, 80));
      depth += end[1] ? -1 : 1;
    }
    out +=
      html.slice(at, m.index) + `<${tag}${attributes.replace(/\s+data-(vi|ja|zh)="[^"]*"/g, '')}>${text}`;
    at = open.lastIndex = end.index;
  }
  return out + html.slice(at);
}
const NAMES = ['alt', 'aria-label'];
/**
 * Puts the alt and aria-label of `lang` in place and drops those of all languages. A named picture or control without a
 * translation stops the script; a decoration keeps alt="".
 */
function describe(html, lang) {
  const tags = /<(\w+)((?:\s+[\w:-]+(?:="[^"]*")?)*)(\s*\/?>)/g;
  return html.replace(tags, (all, tag, attributes, end) => {
    for (const name of NAMES) {
      if (!new RegExp(`\\s${name}="[^"]+"`).test(attributes)) continue;
      const said = new RegExp(`\\sdata-${lang}-${name}="([^"]+)"`).exec(attributes)?.[1];
      if (!said) throw new Error(`no data-${lang}-${name}: ${all.slice(0, 120)}`);
      attributes = attributes.replace(new RegExp(`(\\s${name}=)"[^"]*"`), (_, before) => `${before}"${said}"`);
    }
    return `<${tag}${attributes.replace(/\s+data-(vi|ja|zh)-(alt|aria-label)="[^"]*"/g, '')}${end}`;
  });
}
const pick = re => {
  const m = re.exec(source);
  if (!m) throw new Error('missing: ' + re);
  return m[1];
};
const title = pick(/<title>(.*?)<\/title>/),
  text = pick(/<meta\s+name="description"\s+content="([^"]*)"/);

const tour = /"name": "([^"]*in one minute)", "description": "([^"]*)"/.exec(source);

for (const [lang, l] of Object.entries(LANGS)) {
  let html = translate(describe(source, lang), lang);
  html = html.replaceAll(tour[1], l.tour).replaceAll(tour[2], l.about);
  html = html.replaceAll(title, l.title).replaceAll(text, l.text);
  html = swap(html, '<html lang="en">', `<html lang="${l.tag}">`);
  html = swap(
    html,
    `<link rel="canonical" href="${SITE}/" />`,
    `<link rel="canonical" href="${SITE}/${lang}/" />`,
  );
  html = swap(html, `property="og:url" content="${SITE}/"`, `property="og:url" content="${SITE}/${lang}/"`);
  html = swap(html, 'property="og:locale" content="en_US"', `property="og:locale" content="${l.og}"`);
  // These pages have one language: nothing to guess.
  html = html.replace(/ *<script id="guess">[\s\S]*?<\/script>\n/, '');
  html = html.replace(/ aria-current="true"/, '');
  html = swap(html, `data-lang="${lang}"`, `data-lang="${lang}" aria-current="true"`);
  html = html
    .replaceAll('demo-en.mp4', `demo-${lang}.mp4`)
    .replaceAll('poster-en.webp', `poster-${lang}.webp`);
  if (lang === 'vi') html = html.replaceAll('/tour-en.', '/tour-vi.');
  html = html.replace(
    '<!doctype html>\n',
    '<!doctype html>\n<!-- Made from ../index.html by tools/pages.mjs. Change that file. -->\n',
  );
  write(lang, html);
}

const langs = { en: { tag: 'en', og: 'en_US' }, ...LANGS },
  style = pick(/href="(\/assets\/site\.css\?v=\w+)"/);
for (const topic of topics)
  for (const lang of Object.keys(langs)) write(at(lang, topic.slug), topicPage(topic, lang, { site: SITE, langs, style, at }));

/** Every page of the sitemap names its versions in the other languages. */
const entries = slug => {
  const alternates = [...Object.entries(langs).map(([l, { tag }]) => [tag, l]), ['x-default', 'en']]
    .map(([tag, l]) => `    <xhtml:link rel="alternate" hreflang="${tag}" href="${SITE}${at(l, slug)}"/>\n`)
    .join('');
  return Object.keys(langs)
    .map(l => `  <url>\n    <loc>${SITE}${at(l, slug)}</loc>\n${alternates}  </url>\n`)
    .join('');
};
fs.writeFileSync(
  path.join(root, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    ['', ...topics.map(t => t.slug)].map(entries).join('') +
    `  <url>\n    <loc>${SITE}/app/</loc>\n  </url>\n</urlset>\n`,
);
console.log(`made vi, ja, zh, ${topics.length} topics in ${Object.keys(langs).length} languages and sitemap.xml`);
