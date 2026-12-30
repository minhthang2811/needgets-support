# Needgets website

The public web pages for [Needgets](https://apps.apple.com/app/id6818211080), Lock Screen calendars,
countdowns and widgets for iPhone and iPad: a home page that leads to the App Store, a free wallpaper
maker that runs in the browser, help, and the privacy policy. The app's own code is in a private repository.

## Pages

| Page | English | Vietnamese | Linked from |
|---|---|---|---|
| Home | [`/`](https://minhthang2811.github.io/needgets-support/) | [`/vi/`](https://minhthang2811.github.io/needgets-support/vi/) | App Store Connect Marketing and Support URLs |
| Wallpaper maker | [`/wallpaper/`](https://minhthang2811.github.io/needgets-support/wallpaper/) | [`/vi/hinh-nen/`](https://minhthang2811.github.io/needgets-support/vi/hinh-nen/) | The page to share |
| Support | [`/support/`](https://minhthang2811.github.io/needgets-support/support/) | [`/vi/ho-tro/`](https://minhthang2811.github.io/needgets-support/vi/ho-tro/) | The home page |
| Privacy policy | [`/privacy/`](https://minhthang2811.github.io/needgets-support/privacy/) | [`/privacy/#vi`](https://minhthang2811.github.io/needgets-support/privacy/#vi) | App Store Connect Privacy Policy URL; the app's Settings, paywall and onboarding |

Every page but the policy has one address per language, so a search engine can show each one. The old
addresses (`/#vi`, `/#vi-contact`, `/#en-help`…) still work: `js/page.js` sends them on.

The privacy policy keeps both languages at one address, because App Store Connect and every version of
the app link there. `site.js` shows the one the address names, or else the browser's language.

### Links to a ready-made wallpaper

The maker's address can choose for people, which is useful in a post:

`/vi/hinh-nen/?style=countdown&event=tet&color=lacquer`

- `style`: `dots`, `countdown`, `month`
- `event`: `none`, `tet`, `exam` (Vietnamese page), `valentine` (English page), `own`
- `color`: `midnight`, `lacquer`, `jade`, `plum`, `ink`, `linen`, `sage`

## Files

| File | What it is |
|---|---|
| `style.css` | The one stylesheet, in the app's own colors: lavender paper, one ember accent, SF Pro Rounded headings |
| `js/wallpaper.js` | Draws the wallpapers and works out the Vietnamese lunar calendar |
| `js/hero.js`, `js/maker.js` | The home page's live Lock Screen, and the wallpaper maker |
| `js/page.js` | App Store links, old addresses, the language hint, days until Tết |
| `site.js` | The privacy page's language switch and table of contents |
| `icons.svg` | The icons, as one sprite (adapted from Lucide, ISC License) |
| `images/en`, `images/vi` | Real screens from the app, 560 px wide |
| `images/badge-*.svg` | Apple's own App Store badges. Don't redraw, recolor or tilt them |
| `images/qr-*.svg` | QR codes to the App Store, shown on computers |
| `images/og*.jpg` | The 1200 × 630 cards shown when a page is shared |
| `videos/` | The setup film and its first frame, from the app's own guides |
| `sitemap.xml` | Every page, for Google Search Console |
| `.nojekyll` | Keeps GitHub Pages from running Jekyll over the site |

The pages store nothing and load nothing from other sites (no web fonts, scripts or analytics), as the
privacy policy promises. A photo someone picks in the wallpaper maker never leaves their device.

## Counting downloads

Every App Store link carries a campaign name (`ct=web-vi-home-top`, `ct=web-en-maker-saved`…). Apple counts
them only when the link also carries the account's provider token:

1. In App Store Connect, open Analytics › Acquisition › Campaigns and make a campaign link.
2. Copy the number after `pt=` in it.
3. Paste it into `PROVIDER_TOKEN` at the top of `js/page.js`.

A campaign shows up once at least five people have used it. The QR codes don't pass through `js/page.js`,
so they need new pictures to be counted.

## When the app changes

- **New version live:** update the numbers of dashboards, widget designs and stickers on both home pages.
  They describe **1.10.1** (60 dashboards, more than 20 free). 1.11.0 has 76, with 31 free.
- **Every dashboard shown** says whether it's Free or Pro. Keep that right.
- **The App Store rating** on both home pages was 4.5 from 167 ratings in Vietnam on December 30, 2026.
- **New iPhone sizes** go in the size list of both wallpaper pages.

## Previewing and publishing

Plain HTML with one stylesheet and no build step. To preview, serve the folder with
`python3 -m http.server 8000` and open <http://localhost:8000/>. GitHub Pages serves `main`, `/`,
so a change goes live a minute or so after it lands on `main`.

## Changing the privacy policy

If the app starts to collect, send or keep any new data, update the policy before that version
ships: both halves, and the effective date in each (*Effective …* and *Có hiệu lực từ …*). Then
check that the App Privacy answers in App Store Connect and the app's `PrivacyInfo.xcprivacy` still agree.
