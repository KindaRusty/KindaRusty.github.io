# kindarusty.github.io

Home page of [Travel Animator](https://github.com/KindaRusty/Travel-Animator), the free travel map video maker, in English, Vietnamese, Japanese and Chinese. The studio itself runs at [/app/](https://kindarusty.github.io/app/).

Plain HTML, CSS and JavaScript.

| Path | What it is |
|---|---|
| `index.html` | the page: English text, the other languages in each element's `data-vi`, `data-ja` and `data-zh` |
| `vi/`, `ja/`, `zh/`, `sitemap.xml` | made from it with `node tools/pages.mjs`; run that after every change of `index.html`, `assets/site.css` or `assets/site.js` |
| `app/` | the studio, made by `tools/build-web.mjs` in the Travel Animator repository; do not edit here |
| `assets/` | demo videos, screenshots and looks, made with the app |
