# Buy Meen · பை மீன்

A scroll-driven, photo-real digital fish market for Marina Beach, Chennai. Visitors start at sea, ride the
scroll ashore, watch the women carry the catch up the beach, then enter the market photo and tap a vendor
to meet her and see her produce. IIMB Digital Business & Entrepreneurship project.

| Step | What | Status |
|---|---|---|
| (a) | Sea → shore → carry → market scroll | done |
| (b) | Vendor pop-up with her whole photo | done |
| (c) | Fish spread, detail card, add to basket, fish search | done (fish photos pending, see below) |
| (d) | Basket drawer, masala add-ons, checkout, order confirmation (mock) | done |

## Run it

Requires Node 20 or newer.

```powershell
cd buy-meen
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
```

## How the scroll works

One pinned stage holds four scenes. Each scene slides up over the previous one while the previous keeps
moving more slowly, so there are no cuts, fades or wipes. Timing is in `src/scenes/timing.ts` (units are screens
of scroll). Each scene has its own timeline module; `src/scenes/story.timeline.ts` places them and draws the curtains.

```
src/scenes/
  sea/     SeaScene.tsx    + sea.timeline.ts     photo with rippling water (WebGL), camera tilts down on scroll
  shore/   ShoreScene.tsx  + shore.timeline.ts   camera travels down through the docked boats
  carry/   CarryScene.tsx  + carry.timeline.ts   slow push-in on the women carrying crabs
  market/  MarketScene.tsx + market.timeline.ts  full-width market photo, vendor hotspots, dive-in zoom
  Story.tsx, story.timeline.ts, timing.ts
```

Clicking a vendor dives the camera into her spot, then a solid sheet rises. Her whole photo is shown uncropped
at its own proportions (tall for portrait photos, wide for landscape ones), and her catch fans out as fish cards
(`src/components/SellerModal.tsx`). Tapping a fish opens its detail card (`FishDetail.tsx`): live price,
0.5 kg steps, health at a glance, and Add to basket, which flies the fish into the basket and saves it to
localStorage. Esc closes the top-most card.

**Basket and checkout (`CartDrawer.tsx`):** the basket button opens a woven-basket drawer with three steps:
basket (fish weights in 0.5 kg steps, masala add-ons, a fresh-vs-frozen note, totals), delivery details
(name, 10-digit phone, address, delivery slot, with validation) and an order confirmation. Delivery is
₹49, free over ₹999 (`src/lib/pricing.ts`). Placing an order calls `src/lib/courier.ts`, which is a **mock**
(waits a second and returns an order number). Replace its body with your real courier or backend call.
Masala items are in `src/data/masala.json` (placeholder prices; photos in `public/masala/`). The Aachi pack photos
and the tamarind photo are yours; the Aachi packs are trademarked product images, so get the brand's permission
before a public launch.

**Marina specials:** "Muniyamma Meen Masala" and "Mary Authentic Sea Salt" (₹100 per 100 g) come first in the add-on
list with a "Marina special" label. The masala price (₹60 per 100 g) is a placeholder; change it in `src/data/masala.json`.

**The ecosystem section** (`src/scenes/ecosystem/Ecosystem.tsx`) is a small gallery at the end of the page: a short two-line
note on how the men's work at sea and the women's work in the market form one chain, then five placards with one photo each
in the order of a day (making the net, going to sea, docking the boats, carrying the catch, women selling). It is one
row you scroll sideways (trackpad, touch, arrow buttons or keyboard). Texts and photo paths are in `Ecosystem.tsx`; photos are in `public/story/`.

**Swiggy Porter:** the delivery step has a "Delivery partner" choice with **Swiggy Porter** preselected, and a
"Connect to Swiggy Porter" button. It does not redirect or contact Swiggy: it only marks the order as a Swiggy
Porter pickup request (`courier: 'swiggy-porter'` is passed to `placeOrder` in `src/lib/courier.ts`, where the
comment marks the spot for the real Swiggy business API call later). The alternative is a local market courier.

**Fish search:** the Search button (or press `/`) opens a full-screen search over Tamil names, English names,
scientific names, kind (sea / shellfish / freshwater) and seller names. Examples: `prawn`, `vanjaram`, `இறால்`,
`mackerel`. Words are combined (all must match). Logic is in `src/lib/fishSearch.ts`.

## Replacing data

- **Sellers:** `src/data/sellers.json`. `hotspot` is where she sits in the market photo, as a percentage
  (x from left, y from top, of `public/photos/market-lane.webp`). `fishIds` must match `id`s in `fish.json`.
- **Fish and prices:** `src/data/fish.json`. All prices are placeholders. Health values are approximate per-100 g
  figures: **verify them against IFCT 2017 (NIN) and ICAR-CMFRI data before launch.**

## Replacing images

All photos are in `public/`. They were **AI-upscaled 4x with Real-ESRGAN** so they stay sharp on large screens.
To redo this for a new photo: run `realesrgan-ncnn-vulkan.exe -i in.png -o out.png -n realesrgan-x4plus -s 4`
(from github.com/xinntao/Real-ESRGAN, release v0.2.5.0), then `scripts/finalize-photos.mjs` to write the WebP.
`scripts/make-upscale-inputs.mjs` prepared the inputs (trimming watermark strips). Better still: use original,
full-resolution photos where you have them.

| File | Used for | Source |
|---|---|---|
| photos/sea-boats.webp | Hero. If you swap it, update `SEA_PHOTO.horizon` in `SeaScene.tsx` so ripples stay on the water | Your attachment |
| photos/shore-boats.webp | Shore | Your attachment |
| photos/beach-crab-carriers.webp | Carry | Your attachment |
| photos/market-lane.webp | Market (top 60 px of the original trimmed, which removed a watermark strip) | Your attachment |
| sellers/*.webp | Vendor pop-up. Any shape works: the whole photo is shown | Your attachments, uncropped (Muniyamma's right edge trimmed to remove a watermark) |
| fish/<id>.webp | Fish cut-outs (background removed, head facing left, same 1200x900 transparent canvas). Your pomfret photo plus 18 Wikimedia Commons photos | **Credits in `src/data/credits.json`**, shown in the site footer. Licences are CC0, public domain, CC BY and CC BY-SA, so keep the credits |
| masala/*.webp | Curry leaves, dried chilli, shallots, lime cut-outs | Wikimedia Commons, same credits file |

To add or swap a fish photo: put any photo of the fish on a plain-ish background through
`scripts/fetch-fish-photos.mjs` (downloads) and an offline background remover (`@imgly/background-removal-node`),
then `scripts/normalize-cutouts.mjs` makes it uniform. Or simply save your own transparent `public/fish/<id>.webp`.
Known weak spots: sardine (mathi) is a European sardine, and the ribbonfish (vaalai) is naturally very thin.

Use real photos of sellers **only with their consent**. The names in `sellers.json` are placeholders.
The photos are small (about 700 px wide), so full-screen scenes are upscaled and look soft. Higher-resolution
originals will sharpen the site noticeably.

## Sound

Off by default (speaker button, top right). The waves are synthesised in the browser. Add
`public/audio/market-chatter.mp3` to layer market chatter on top.

## Accessibility and motion

- With `prefers-reduced-motion`, pinning, smooth scroll and the water ripple are off and the scenes stack as plain sections.
- Vendors are buttons; tabbing to one scrolls the market photo so she is in view.
- Tamil is the default language; the தமிழ் / EN toggle switches it. Fish names always show Tamil script first.
