# Srikanth Gowda, product design portfolio

Live at https://srikanthgowda.vercel.app

## Where things are

- `assets/` styles (`site.css`), scripts (`*.js`) and images. Edit these directly.
- `_source/build.py` holds all page text and HTML: the home page and every case study. To change words or sections, edit this file, then rebuild.
- `index.html` and `work/*.html` are made by the build. Don't edit them by hand, the next build overwrites them.
- `assets/room.js` the room every page sits in: day and night, the light cord, the clock and weather in the corner, and the menu. From 1360px wide the corners stay fixed at the edges. Below that a glass menu sits at the bottom once you scroll. Its styles start at "Every page is the same room" in `site.css`. The cord's HTML is `light_cord()` in `_source/build.py`.
- `assets/window.js` the Bangalore window in the hero: traffic, opening and closing, the intro, and "See the full city". The markers in the full view are `CITY_SPOTS` in `_source/build.py`. Its pictures are in `assets/window/` (the `-3000` and `-2x` ones are only fetched for the full view), and its HTML is `hero_window()` in `_source/build.py`. `window-sound.js` plays the street sound and makes all the small sounds. The city itself is a recording, `city.mp3`, and `CITY` in that file is how loud it is. `window-street.js` says where the lanes and vehicles are. The intro plays once per browser tab, so open a new tab to see it again. Until the city has loaded you see `--soft-city` in `site.css`, a blurred copy of it in one kilobyte (one for day, one for night). If you change the city pictures, remake those two.
- `assets/board/` the case study board on the home page: teak frame, green felt and lacquered pins. Each card is made by `pinned()` in `_source/build.py`, and the styles start at "The case study board" in `site.css`. `board.js` swings the Wardio card and changes its Google Play review. The reviews come from `REVIEWS` in `_source/build.py`.
- `assets/pages.js` the soft move between the board and a project. The look of it is "Moving between pages" at the end of `site.css`.
- `assets/trip.js` the parakeet beside the window on the home page, a few thin branches at the sides, and the small tree by the letter box. The bird waits on its branch, or on the sill when the window is open (`window.js` draws it there). When the visitor reaches the letter box it comes down from the top of the screen (`letter.js`), and it is back at the window when they are. Only on the home page, and only from 1360 px wide, where there is empty wall beside the page. Pictures are in `assets/trip/`, `-l` for the left side and `-r` for the right.
- `assets/letter.js` the letter and the red letter box at the end of every page. The visitor writes on the letter, posts it, and their own email app opens with it. The address is `EMAIL` and the words are in `CONTACT`, both in `_source/build.py`. Pictures are in `assets/letter/`. `bird.webp` there is the parakeet, 48 pictures, 8 across and 6 down. The rows are: turning its head, reading along a line, bending down, small habits, a wing beat, and a steep wing beat for close to the box.
- `assets/cv.js` the paper folder that hands out the CV. The PDF is `assets/cv/Srikanth_Resume.pdf`. To update it, replace that file and keep the name. `page.webp` is the small picture of its first page.
- `assets/homesense.js` the HomeSense phone that plays by itself. Every screen is in `SCREENS` and every animation is a short script in `SHOWS`. The styles start at "HomeSense case study" at the end of `site.css`. `assets/homesense/home.webp` is a picture of that phone for the home page.
- `BLOCKED` in `_source/build.py` the countries that can't see the site, for now the US. They get `unavailable.html` instead. The rule itself ends up in `vercel.json`, which is also made by the build.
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
- Search engines may list every page in `STORY_ORDER` and the home page. `sitemap.xml` and `robots.txt` are made by the build. The CV carries `noindex`, as it has a phone number in it.
- `assets/share.jpg` is the picture people see when they share a link to the site.

## Deploy

Branch `vercel-site` is the live site. Vercel is not connected to this repo yet, so a push does not deploy by itself.
Connect `srikanthrajjj/portfolio` in the Vercel project's Git settings with `vercel-site` as the production branch, then every push goes live.
