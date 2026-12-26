// The topic pages: one page for each thing people look for, in every language. tools/pages.mjs writes them.
//
// A page is one file in tools/topics/, named like its address. It holds the film at the top, the picture or two below,
// and for each language: name (in links), title, text (for search engines), h1, lead, film (what the film shows), how,
// steps [[title, text]], more { title, text, ticks, alt }, also (the same, for the second picture), limits and
// faq [[question, answer]]. The texts are HTML. Films are named <file>-<language>.mp4, their pictures
// <poster>-<language>.webp.
import fs from 'node:fs';
import path from 'node:path';

const here = path.join(import.meta.dirname, 'topics');
/** The order of the links. */
const ORDER = ['photos-to-map-video', 'travel-route-animation', 'flight-map-animation', 'gpx-to-video'];
const MADE = '2026-12-26T20:00:00+07:00';

const files = fs.readdirSync(here).map(f => f.replace(/\.mjs$/, ''));
for (const f of files) if (!ORDER.includes(f)) throw new Error('not in ORDER: ' + f);
export const topics = await Promise.all(
  ORDER.map(async slug => ({ slug, ...(await import(`./topics/${slug}.mjs`)).default })),
);

const SAYS = {
  en: {
    home: 'Home',
    open: 'Open in the browser',
    all: 'See everything it does',
    fine: 'Free and open source · no account · no watermark · also for Windows and Android',
    limits: 'Good to know <em>before you start</em>',
    faq: 'Questions and <em>answers</em>',
    others: 'More ways to <em>tell a trip</em>',
    try: 'Try it with your own trip',
    needs: 'Runs in Chrome, Edge, or Safari 26 and later. Everything stays on your device.',
    language: 'Language',
    path: 'You are here',
    source: 'Source code',
    samples: 'The trips on this page are samples. The videos were exported with Travel Animator itself.',
  },
  vi: {
    home: 'Trang chủ',
    open: 'Dùng ngay trên web',
    all: 'Xem mọi tính năng',
    fine: 'Miễn phí, mã nguồn mở · không cần tài khoản · không logo · có cả bản Windows và Android',
    limits: 'Nên biết <em>trước khi làm</em>',
    faq: 'Hỏi và <em>đáp</em>',
    others: 'Những cách khác để <em>kể chuyến đi</em>',
    try: 'Thử với chuyến đi của bạn',
    needs: 'Chạy trên Chrome, Edge, hoặc Safari 26 trở lên. Mọi thứ nằm lại trên máy bạn.',
    language: 'Ngôn ngữ',
    path: 'Bạn đang ở',
    source: 'Mã nguồn',
    samples: 'Các chuyến đi trên trang là ví dụ. Video được xuất bằng chính Travel Animator.',
  },
  ja: {
    home: 'ホーム',
    open: 'ブラウザーで使う',
    all: 'すべての機能を見る',
    fine: '無料のオープンソース・アカウント不要・ロゴなし・Windows 版と Android 版もあります',
    limits: 'はじめる前に<wbr><em>知っておきたいこと</em>',
    faq: 'よくある<em>質問</em>',
    others: '旅を動画にする<wbr><em>ほかの方法</em>',
    try: 'あなたの旅で試す',
    needs: 'Chrome、Edge、または Safari 26以降で動きます。データはすべて端末に残ります。',
    language: '言語',
    path: '現在のページ',
    source: 'ソースコード',
    samples: 'このページの旅はサンプルです。動画は Travel Animator で書き出したものです。',
  },
  zh: {
    home: '首页',
    open: '在浏览器中使用',
    all: '查看全部功能',
    fine: '免费开源 · 无需账号 · 无水印 · 另有 Windows 和 Android 版',
    limits: '开始之前<wbr><em>值得了解</em>',
    faq: '常见<em>问题</em>',
    others: '讲述旅程的<wbr><em>其他方式</em>',
    try: '用你自己的旅程试试',
    needs: '支持 Chrome、Edge，或 Safari 26 及以上版本。所有内容都留在你的设备上。',
    language: '语言',
    path: '当前位置',
    source: '源代码',
    samples: '本页的旅程均为示例，视频由 Travel Animator 导出。',
  },
};
const LANG_NAMES = { en: ['EN', 'English'], vi: ['VI', 'Tiếng Việt'], ja: ['日本語', '日本語'], zh: ['中文', '简体中文'] };
const plain = html => html.replace(/<[^>]+>/g, '');

/**
 * The HTML of a topic in one language. `site`: address of the website; `langs`: { en: { tag, og } ... };
 * `style`: address of the style sheet; `at(lang, slug)`: path of a page.
 */
export function topicPage(topic, lang, { site, langs, style, at }) {
  const t = topic[lang],
    says = SAYS[lang],
    { film, picture, second } = topic,
    url = site + at(lang, topic.slug),
    home = at(lang, ''),
    movie = `/assets/video/${film.file}-${lang}.mp4`,
    poster = `/assets/video/${film.poster}-${lang}.webp`;
  for (const f of [movie, poster, ...[picture, second].filter(Boolean).map(p => `/assets/img/${p.file}.webp`)])
    if (!fs.existsSync(path.join(here, '../..', f))) throw new Error(`${topic.slug}: no ${f}`);
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': url,
        url,
        name: t.title,
        description: t.text,
        inLanguage: langs[lang].tag,
        about: { '@id': `${site}/#app` },
        isPartOf: { '@type': 'WebSite', name: 'Travel Animator', url: site + '/' },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Travel Animator', item: site + home },
          { '@type': 'ListItem', position: 2, name: t.name, item: url },
        ],
      },
      {
        '@type': 'VideoObject',
        name: t.film,
        description: t.text,
        thumbnailUrl: site + poster,
        contentUrl: site + movie,
        duration: `PT${film.seconds}S`,
        uploadDate: MADE,
      },
    ],
  };
  const block = (part, image, flip) => `
      <section class="from${flip ? ' write' : ''}">
        <div class="from-text">
          <h2>${part.title}</h2>
          <p>${part.text}</p>
          <ul class="ticks">
${part.ticks.map(x => `            <li>${x}</li>`).join('\n')}
          </ul>
        </div>
        <figure class="window sheet">
          <img src="/assets/img/${image.file}.webp" alt="${part.alt}" loading="lazy" width="${image.width}" height="${image.height}" />
        </figure>
      </section>`;
  const alternates = [...Object.entries(langs).map(([l, { tag }]) => [tag, l]), ['x-default', 'en']];
  return `<!doctype html>
<!-- Made by tools/pages.mjs from tools/topics/${topic.slug}.mjs. Change that file. -->
<html lang="${langs[lang].tag}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${t.title}</title>
    <meta name="description" content="${t.text}" />
    <link rel="canonical" href="${url}" />
${alternates.map(([tag, l]) => `    <link rel="alternate" hreflang="${tag}" href="${site}${at(l, topic.slug)}" />`).join('\n')}
    <meta name="theme-color" content="#ffe04a" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Travel Animator" />
    <meta property="og:locale" content="${langs[lang].og}" />
    <meta property="og:title" content="${t.title}" />
    <meta property="og:description" content="${t.text}" />
    <meta property="og:image" content="${site}${film.width > film.height ? poster : '/assets/img/og.jpg'}" />
    <meta property="og:url" content="${url}" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">
      ${JSON.stringify(data).replaceAll('<', '\\u003c')}
    </script>
    <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml" />
    <link rel="preload" href="/assets/fonts/be-vietnam-pro-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="${style}" />
  </head>
  <body class="topic">
    <header class="nav">
      <a class="brand" href="${home}" aria-label="Travel Animator">
        <img src="/assets/favicon.svg" alt="" width="30" height="30" />
        <span>Travel Animator</span>
      </a>
      <div class="navright">
        <nav class="lang" aria-label="${says.language}">
${Object.keys(langs)
  .map(l => {
    const [short, name] = LANG_NAMES[l];
    return `          <a href="${at(l, topic.slug)}"${l === lang ? ' aria-current="page"' : ''} lang="${langs[l].tag}" hreflang="${langs[l].tag}" title="${name}">${short}</a>`;
  })
  .join('\n')}
        </nav>
      </div>
    </header>

    <main>
      <section class="hero">
        <div class="hero-text">
          <nav class="crumbs" aria-label="${says.path}"><a href="${home}">${says.home}</a> <span aria-hidden="true">/</span> <span aria-current="page">${t.name}</span></nav>
          <h1>${t.h1}</h1>
          <p class="lead">${t.lead}</p>
          <div class="cta">
            <a class="btn primary" href="/app/">${says.open}</a>
            <a class="btn" href="${home}">${says.all}</a>
          </div>
          <p class="fine">${says.fine}</p>
        </div>
        <figure class="film" style="--shape: ${film.width} / ${film.height}">
          <video autoplay muted loop playsinline controls preload="metadata" width="${film.width}" height="${film.height}" poster="${poster}" src="${movie}" aria-label="${t.film}"></video>
          <figcaption>${t.film}</figcaption>
        </figure>
      </section>

      <section>
        <h2>${t.how}</h2>
        <ol class="steps">
${t.steps
  .map(
    ([title, text], i) => `          <li>
            <b>${i + 1}</b>
            <div>
              <h3>${title}</h3>
              <p>${text}</p>
            </div>
          </li>`,
  )
  .join('\n')}
        </ol>
      </section>
${block(t.more, picture, true)}
${second ? block(t.also, second, false) : ''}
      <section class="limits">
        <h2>${says.limits}</h2>
        <ul>
${t.limits.map(x => `          <li>${x}</li>`).join('\n')}
        </ul>
      </section>

      <section class="faq">
        <div class="head"><h2>${says.faq}</h2></div>
${t.faq
  .map(
    ([q, a]) => `        <details>
          <summary><h3>${q}</h3></summary>
          <p>${a}</p>
        </details>`,
  )
  .join('\n')}
      </section>

      <section class="begin">
        <h2>${says.try}</h2>
        <p>${says.needs}</p>
        <a class="btn primary" href="/app/">${says.open}</a>
      </section>

      <section>
        <h2>${says.others}</h2>
        ${topicLinks(lang, at, topic.slug)}
      </section>
    </main>

    <footer class="foot">
      <div>
        <p class="sig">Made by <b>KindaRusty</b></p>
        <p>${says.samples}</p>
      </div>
      <p class="legal">
        <a href="https://github.com/KindaRusty/Travel-Animator">${says.source}</a> ·
        <a href="https://github.com/KindaRusty/Travel-Animator/blob/main/LICENSE">GPL-3.0</a>
      </p>
    </footer>
  </body>
</html>
`;
}
/** The list of links to the topic pages of a language, without the page it stands on. */
export const topicLinks = (lang, at, without) =>
  `<ul class="topics">${topics
    .filter(t => t.slug !== without)
    .map(
      t =>
        `<li><a href="${at(lang, t.slug)}"><b>${t[lang].name}</b><span>${plain(t[lang].text).match(/^.*?[.。](?=\s|\S|$)/)[0]}</span></a></li>`,
    )
    .join('')}</ul>`;
