# BID Pay landing page

The public landing page for the BID Pay app. One page, in Mongolian, built with Next.js (App Router), React and
TypeScript. The hero is a live 3D scene drawn with three.js.

## Run it

Requires Node 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build and serve

```bash
npm run lint
npm run type-check
npm run build
```

The site's public address is `siteUrl` in `src/content/site.ts`. It goes into the canonical link, the sitemap,
`robots.txt` and the share preview, so change it there if the domain ever changes.

## Deploy

The site deploys the same way as the BID landing (`bid-landing-front-new`): a Docker image is built on your machine,
copied to the BID server (`103.153.141.134`, into `/home/cloudmn/bidpay/`, created on the first push) and run there. It needs Docker running
locally and SSH access to the server as `root`. The `Makefile` holds every step and every setting, with
nothing else to set: the site's address lives in the code (`siteUrl` in `src/content/site.ts`). To deploy:

```bash
make full-deploy
```

That runs three steps, which also work on their own:

| Step | What it does |
| --- | --- |
| `make build` | Builds the `bidpay-landing` image for `linux/amd64`. |
| `make push` | Saves the image to `bidpay-landing.tar` and copies it to `/home/cloudmn/bidpay/` on the server with `scp`. |
| `make videos` | Copies the how-to videos to the server. Not part of `full-deploy`; see "How-to videos". |
| `make ssh-deploy` | On the server: loads the image, replaces the `bidpay-landing` container, and prints its status and logs. |

The container listens on port 3004 (that server already uses 3001, 3003 and 8086), restarts with the server, and serves
plain HTTP. On the server, nginx serves `https://bidpay.mn` and `www.bidpay.mn` and passes them to `127.0.0.1:3004`
(`/etc/nginx/conf.d/bidpay.conf`, next to the BID sites' `bid_web.conf`; a copy is in `deploy/nginx-bidpay.conf`).
Plain `http://` is redirected to `https://bidpay.mn`. The certificate is Let's Encrypt, from certbot, and renews by
itself. Deploys never touch nginx. Any of the Makefile's settings can be changed per run, e.g.
`make ssh-deploy HOST_PORT=3010`.

To try the image locally:

```bash
make build
docker run --rm -p 3004:3004 bidpay-landing
```

The build produces a self-contained server in `.next/standalone`, which is what the image ships. The site also
builds on Vercel with no settings, if a preview address is ever needed.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/content/site.ts` | All wording, links, example amounts. Change text here, not in the components. |
| `src/app/layout.tsx` | Fonts, page title and description, share and app-banner tags. |
| `src/app/globals.css` | All styles. Colours and type are the variables at the top. |
| `src/components/` | One file per section of the page, top to bottom: `Notice`, `Header`, `Hero`, `Split`, `Features` (with `TierBadge`), `Screens`, `Guides`, `Faq`, `Download`, `Footer`. |
| `src/three/` | The 3D kit (`kit.js`), the hero scene built from it (`bp3d.js`), and the poses for the still images (`stills.js`). |
| `public/img/` | App screenshots, the rendered 3D stills, the icon. |
| `prototype/` | An earlier approved prototype, kept for reference only; the page has moved on since. Not part of the build. |
| `research/` | The design research board and its capture scripts. Not part of the build. |

## How-to videos

Eleven short videos show how to do things in the app. The landing page shows the first four (section `Guides`);
`/zaavar` lists them all, and each has its own address, e.g. `/zaavar/nuuts-ug-sergeeh`, to send to a customer.

- **The files** are `public/video/<slug>.mp4` and are not in git or in the Docker image. On the server they live in
  `/home/cloudmn/uploads/bidpay/`, which `make ssh-deploy` mounts into the container (read-only). Everything in that
  folder is public under `/video/`, so keep it to our videos: `uploads/` itself belongs to the BID website. Copy them there once
  with `make videos`, before the first deploy that needs them. Later deploys leave them alone.
- **Titles, order and written steps** are in `src/content/guides.ts`. Each step has the second it starts, so the page
  can follow the video and jump to a step.
- **The player** (`GuidePlayer.tsx`) shows only the phone from the widescreen video, enlarged with CSS, and writes the
  step out beside it, because neither can be read at phone size in the original. On small screens the view glides to
  the part of the app each step is about; those positions are in `src/content/guide-focus.json`, found by
  `research/tools/guide-focus.py`. This relies on the videos' shared layout: 1920 x 1080 with the phone in the same
  place. If a video fails to load, the steps still work as a written guide.
- **To add or replace one:** put the MP4 (H.264) in `public/video`, add or update its entry in `guides.ts`, add
  `<slug>.webp` (the app screen alone: 408 x 890 at 241, 126 in the frame, taken at `thumbAt`) and
  `<slug>-poster.webp` (1280 x 720, a full frame) to `public/img/zaavar`, run `python3 research/tools/guide-focus.py`,
  then `make videos` and `make full-deploy`. Under an existing name, browsers may show the
  old video for up to a day.
- The videos have music only, no speech, so they start muted.

## Merchant page

`/merchant` is for shops that want to take BID Pay, and the band before the download section leads to it. All its
wording and fields are in `src/content/merchant.ts`; the form is `src/components/MerchantForm.tsx`.

- **The form is a design for now.** It sends nothing. While `merchantForm.ready` is `false`, the live site shows a link
  to the team's Google Form in its place; `npm run dev` shows the whole form, including the thank-you screen.
- The fields follow the Google Form and line up with `shop_merchants` in admin-back. To connect it: replace `send()` in
  `MerchantForm.tsx` with the real request, then set `ready` to `true`.
- **The shop is live 3D and reacts.** `MerchantStory.tsx` keeps it on screen while the words scroll past and tells it
  what to do (`set({...})` in `src/three/shop3d.js`): scan the QR, show the shop in the app, stack up sales. At the
  form it is night. The chosen business type lands on the roof, the typed name goes on the sign, a company gets an
  upper floor, branches appear as small shops, and each finished step switches on more lights. Sending the form brings
  the morning, opens the door and throws coins. The mushroom lamps glow all night, the street lamps come on with the
  first answer, and the cat naps until then.
- The ten business types are objects in `src/three/goods.js`. Their pictures on the form's buttons are stills:
  `render-stills.js goods-tv goods-car ...`. `render-stills.js shop` renders `m-shop.webp`, which the landing page
  shows, and which stands in for the live shop with reduced motion, without WebGL or without script.

## How the hero works

The words are on screen from the first paint. Beside them, a phone running the app rises into place, then the
price of a purchase appears in front of it, is cut into payments, and each piece turns over to show its amount;
the first is marked paid in orange. Each cycle uses a new amount and a new number of payments
(`hero.cycles` in `site.ts`).

1. A small script in `layout.tsx` runs before first paint. If the visitor allows motion and the browser has
   WebGL, it sets `data-3d` on `<html>`, which keeps the still image hidden so it does not flash first.
2. `Hero.tsx` loads the 3D scene as a separate chunk, so it does not hold up the page, and fades it in.
3. If the scene fails to load, the still comes back; CSS also brings it back after 5 seconds if no script runs.

With reduced motion, without WebGL or without JavaScript, the page shows the still (`public/img/hero-poster.webp`).

## Colour

Orange is an accent only: the download buttons, the paid payment, the diagram's flow, section markers, and
hover states. Backgrounds stay paper, white and ink. Keep it that way when adding sections.

## Review link

The team reviews the page at a private claude.ai link that cannot run Next.js. `research/tools/preview.py`
builds a static copy from the production build for it:

```bash
npm run build
python3 research/tools/preview.py /path/to/out
```

The copy uses the real prerendered markup and stylesheet, and the real 3D module. Its client behaviour comes from
`research/tools/preview.js`, a plain-script stand-in for `Header`, `Hero`, `ScrollEffects` and
`DownloadLink`; update it when those change.

## 3D notes

- **One material.** Every object on the page is the same soft clay in two tones, charcoal and brand orange, with
  white only for small details; the tier medals add bronze, silver and gold in the same clay. One studio
  light. All of it is defined once in `src/three/kit.js`: the palette, the `clay()` material, the light, and every
  model (phone, price slab, headphones, payment pieces, cards, coins, tier medals). New objects belong there too.
- `src/three/bp3d.js` is the live hero scene; `src/three/stills.js` poses the still images. Both build from the kit.
- The stills (`hero-poster.webp`, and `s-choose.webp`, the Beats-style headphones with the BID mark on the cup, shown as the product in section 2's phone; the
  mark is cut from `public/img/icon.webp` when it renders)
  are rendered, never drawn by hand. After changing a model, render them all again (or name the ones to render,
  e.g. `render-stills.js choose`, which skips the hero poster):

  ```bash
  NODE_PATH=/path/to/node_modules node research/tools/render-stills.js
  ```

  This needs Playwright with Chromium on `NODE_PATH` (`npm i playwright@1.48.2` anywhere, then
  `npx playwright install chromium`). Every still is framed by its own outline at the same camera angle, on a
  transparent background; the page puts each on the same plate.
- Section 2 (`Split.tsx`) shows the three steps beside a phone that plays them in the app's own look: the
  product in BID shop, the split sheet, then the home screen with the first part paid and a "Төлөлт амжилттай"
  toast. The phone is plain HTML and CSS; grey lines stand in for every name and figure, and the number of parts
  changes each time the flow starts over (2 to 6). Scrolling drives it: `SplitMotion.tsx` makes `.ftrack` taller
  than the flow, the flow sticks, and how far the visitor has scrolled through picks the screen (it sets `data-s`
  on `.flow`; the words it can hold are listed in `globals.css`). It shrinks the phone a little on short screens;
  on phones only the current step shows, under a three-part bar. Where the flow cannot fit on screen (a phone held
  sideways) it plays by itself instead, pausing under the mouse. The steps are buttons that scroll, or jump, to
  their screen. Without script the first screen shows and nothing sticks; with reduced motion nothing sticks or
  plays, but the buttons still switch screens. The `s-split` and `s-pay` stills are no longer on the page.
- Section 3 (`Features.tsx`) no longer uses 3D stills: it shows the real service wordmarks (`public/img/bid/`) and
  the app's own tier badge artwork (`public/img/tiers/`, shown by `TierBadge.tsx`). Its motion lives in
  `FeatureMotion.tsx` and `TierSpot.tsx`: the service stack turns over every few seconds while on screen (pausing
  under the pointer); savings goals (after X Money's pots and Quicken's goal cards) rise in, fill their bars, drift,
  and the reward goal gives off a "+ урамшуулал" chip; the tier badge turns from Standard to gold in a spotlight
  above a track of the four tiers (after FARFETCH), and tapping a tier stops it there. Without script or with
  reduced motion everything shows complete and still, resting on Standard. The savings goal names are examples. The `f-*.webp` stills and their models in the kit are no longer on the page.
- `three` is pinned to 0.128.0. The colour and lighting code targets that release; later releases changed colour
  management and light units, so an upgrade needs the scene re-tuned by eye.
- The phone in the scene shows `public/img/app-home.webp`. Replace that file to update the screen.

## Before launch

These are placeholders or unconfirmed and need a decision from the BID Pay team:

- **Wording.** All Mongolian copy in `src/content/site.ts` is a first draft.
- **Number of payments.** The page never states one number. The hero shows examples from 2 to 6
  (`hero.cycles` in `site.ts`), which is the team's working range, not yet confirmed. Also unconfirmed: whether
  payments are equal, and anything about fees or interest (the page says nothing on either).
- **Amounts.** The figures in the hero are examples. The rest of the page shows none.
- **Services.** Section 3 shows BID credit, debit, point and Corporate credit with their wordmarks (in
  `research/assets/`), drawn as a stack of cards. They are not cards: BID offers no card service, so the copy never
  says карт and the cards carry no chip or contactless mark. Credit, debit and point are BID's real wordmarks.
  Corporate credit's was made here: BID's real logo cut from the credit wordmark, with "Corporate credit" set in
  Questrial, the closest match to the wordmark lettering. Replace it with the official file if BID has one.
  Барьцаат credit was taken off the page. Colours: bright orange, ink, a cool slate and a deep navy; the one-line
  descriptions are placeholders; confirm them.
- **Tier screenshot.** Section 3 uses the app's own tier badges (`public/img/tiers/`, originals in
  `research/assets/`). The Хэрэглэгчийн түвшин screenshot in the Апп дотор section still shows tier thresholds and
  point percentages, which PRODUCT.md keeps off the page.
- **QR code.** It holds `https://bidpay.mn/get`, which sends iPhones to the App Store, Android phones to Google Play
  and anything else to the download section (`src/app/get/route.ts`). It works only once that page is live, so
  deploy before printing or sharing the code, and keep the address working afterwards.
- **Terms shown in the how-to videos.** The registration video opens on a screen with real loan rates and limits; the
  others mention the 15-day payment interval, the number of parts and the 5,000₮ fee for the limit check. The page
  text leaves these out, but the videos show them. Confirm they may be public.
- **Merchant page.** Confirm the three points (QR payment, the shop listed in the app, sales on the merchant web), that a
  contract is the last step, and what the page may say about fees and payout times; it says nothing on either. The form
  asks for register numbers, so it needs a privacy notice before it goes live.
- **Legal pages.** There are no terms or privacy links yet.
- **Real devices.** The 3D scene has been checked in a headless browser only. Test it on mid-range Android
  phones before launch.
