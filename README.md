# kindarusty.github.io

Home page of [Travel Animator](https://github.com/KindaRusty/Travel-Animator), the free travel map video maker, in English, Vietnamese, Japanese and Chinese. The studio itself runs at [/app/](https://kindarusty.github.io/app/).

Plain HTML, CSS and JavaScript.

| Path | What it is |
|---|---|
| `index.html` | the page: English text, the other languages in each element's `data-vi`, `data-ja` and `data-zh` |
| `tools/topics/` | the topic pages, one file each with all four languages: photos to map video, travel route animation, flight map animation, GPX to video. A new page is a new file there and its name in `ORDER` of `tools/topics.mjs`, which holds their frame |
| `vi/`, `ja/`, `zh/`, `gpx-to-video/` and the other topic folders, `sitemap.xml` | made with `node tools/pages.mjs`; run that after every change of `index.html`, `tools/topics/`, `assets/site.css` or `assets/site.js` |
| `app/` | the studio, made by `tools/build-web.mjs` in the Travel Animator repository; do not edit here |
| `assets/` | demo videos, screenshots and looks, made with the app |
