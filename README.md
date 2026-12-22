# Srikanth Gowda, product design portfolio

Live at https://srikanthgowda.vercel.app

## Where things are

- `assets/` styles (`site.css`), scripts (`*.js`) and images. Edit these directly.
- `_source/build.py` holds all page text and HTML: the home page and every case study. To change words or sections, edit this file, then rebuild.
- `index.html` and `work/*.html` are made by the build. Don't edit them by hand, the next build overwrites them.
- `api/geo.js` a small Vercel function that tells the visitor counter which country a visit came from.
- `tools/browserless/` a small Node check that opens a page in a Browserless managed browser. Setup notes are in its README. It is not published, see `.vercelignore`.
- `_source/` and this README are not published, see `.vercelignore`.

## Rebuild the pages

From the repo root:

```
python3 _source/build.py .
```

Needs Python 3.11 or newer. Nothing to install.

## Text rules

- No em dashes, arrows or middle dots in page text.
- External links open in a new tab. The build adds this.
- Straight quotes become curly quotes. The build does this too.
- Pages carry `noindex` until the site goes live for search.

## Deploy

Branch `vercel-site` is the live site. Vercel is not connected to this repo yet, so a push does not deploy by itself.
Connect `srikanthrajjj/portfolio` in the Vercel project's Git settings with `vercel-site` as the production branch, then every push goes live.
