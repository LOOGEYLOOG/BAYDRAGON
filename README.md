# Baydragon — website rebuild

The new front end for [baydragon.co.nz](https://www.baydragon.co.nz), built from the **"Baydragon Shop v3"** redesign. It covers the functions listed in the *Baydragon Website Build* functionality audit.

It's a static site (plain HTML, CSS and JavaScript, no build framework), so it runs on GitHub Pages as it is. Everything that needs a server is mocked in the browser for now and marked as a preview in the UI: payments, real accounts, live stock, emails. See [What still needs a backend](#what-still-needs-a-backend).

## Pages

| Page | What it does | Audit section |
|---|---|---|
| `index.html` | Ticker, featured carousel, hero, shop by game, new & pre‑order tabs, specials, events, stores | 1, 9, 10 |
| `shop.html` | Full catalogue of **1,020 items**: the 93 priced products plus every other product from the discovered URL list. Department tabs (trading card games, sports cards, board games, miniatures), all 30 games, type / availability / special / price filters, "priced items only", sort, search (also by product code, stock line or card ID), "show more" paging. Filters live in the URL (`?dept=sports&game=magic&status=pre-order&priced=1`) | 1, 8, 11 |
| `product.html?id=…` | Product detail (`&line=…` and `&card=…` open a stock line or single, and every product lists its stock lines and singles). Catalogue items without a price yet get a listing page with code, game, image, old address and "ask about this item". Full products: price, RRP saving, **volume tiers**, bonus points, Afterpay/Laybuy split, **pre‑order** release date + countdown + deposit, **stock for each store**, **backorder**, purchase limit, delivery & click‑and‑collect options, specs, related, email to a friend, Product/Breadcrumb JSON‑LD | 1, 5, 7, 8 |
| `singles.html` | **Card database**: search by name/set/number, filter by game, set, rarity, condition and stock; paged; choose a quantity and add to cart | 2 |
| `sell.html` | **Trade‑in / buylist**: cards wanted with cash vs +20% credit prices, a quantity for each card, "add every card from this set", send-a-list form, posting instructions | 3 |
| `cart.html` | Cart + 4‑step checkout. Products, singles and trade‑ins go in **one order**. Pre‑order deposit or pay in full, ship together, standard/rural/untracked card post/click & collect, card/Afterpay/Laybuy/bank transfer/pay in store, store credit, points earned | 1, 3, 5, 6, 7 |
| `account.html` | Sign in / register / reset password, "keep me signed in 4 weeks", order history, **bonus points** balance + history, **convert points → store credit**, newsletter opt‑in | 4, 5 |
| `events.html` | Monthly **calendar** with previous/next month, filters by game and store, event detail, reserve a spot | 9 |
| `stores.html`, `help.html`, `policies.html`, `news.html` | Stores & hours, FAQ (shipping, payment, pre‑orders, points, trade‑ins), conditions/privacy/refunds, news archive | 10 |
| `404.html` | **Legacy URL redirects**: old `/category/01/item/…`, `/category/01/line/…` (→ `&line=`), `/category/…/single/…` (→ `&card=`), brand pages for all 30 games, departments 06 / 08 / 10, `/help/faq`, `/tcg` links (with or without `;jsessionid=…`) go to the matching new page | 13 |
| `redirects.html` | **URL redirect map**: all 1,036 discovered URLs with the page each one opens, filters (type, needs a name, search) and a CSV download for server 301s. Not indexed | 13 |

`sitemap.xml` and `robots.txt` are generated as well.

## Run it locally

```sh
node tools/serve.mjs        # http://localhost:8080
```

The server has no dependencies. Unknown paths get `404.html`, the same as GitHub Pages, so you can test the legacy redirects, e.g. `http://localhost:8080/category/01/item/01050100868`.

## Publish on GitHub Pages

Repository **Settings → Pages → Build and deployment → Deploy from a branch**, then choose the branch and `/ (root)`. The site works at a project path (`/BAYDRAGON/`) or on a custom domain. The `.nojekyll` file stops GitHub from processing the files.

## Data

All catalogue data comes from CSV files in `data/source/`, compiled into `data/catalogue.js`:

```sh
node tools/build-data.mjs   # rebuilds data/catalogue.js, sitemap.xml, robots.txt
```

| File | Contents | Status |
|---|---|---|
| `data/source/products.csv` | 93 products: the product set from the Shop v3 design. 57 of them are mapped to their **real legacy product IDs** and CDN images, plus the Digimon volume‑pricing example from the audit | Names, prices and images come from the design. Stock numbers and release dates are **placeholders** |
| `data/source/singles.csv` | 76 rows (36 real cards × conditions) for the card database and buylist | Cards, sets, numbers and rarities are real. Prices, quantities and buy prices are **placeholders** |
| `data/source/legacy-urls.csv` | All 1,036 discovered product URLs (from `BayDragon_Discovered_Product_URLs.csv`) | Real |
| `data/source/photos.csv` | High-resolution photos kept in `assets/img/`: 42 product photos (`use=product`, shown everywhere) and 12 homepage slider photos (`use=hero`). Each row records the source image URL and page. Resized to 1200 px WebP | From TCG stores' product pages, checked by hand. Confirm you may use them, or swap in distributor press images with the same file names |
| `data/source/images.csv` | 58 confirmed CDN image URLs (57 item photos, 1 stock‑line photo). These override the guessed URL for the matching product | Real. Marks which catalogue items have a photo. Item photos load as `_large.jpg` first (as in the V3 design) and fall back to the confirmed `_small.jpg` |
| `data/source/catalogue-names.csv` | `id, name, status` for 181 legacy products, read from the live site's newest listings per game | Real names. Every other legacy product shows its code until the export arrives |

**To load the real inventory**, export the current database to these same columns and re-run the build:

- `products.csv`: `id, line, name, game, type, price, compare_at, status, release, stock_online, stock_botany, image, limit, tiers, description`
  - `id` is the 11‑digit legacy product ID (keep the leading zero), so old URLs keep working.
  - `tiers` looks like `2:201.00|6:188.00` (minimum quantity : unit price).
  - `image` is `item`, `line` or a full URL.
- `singles.csv`: `id, name, game, set, number, rarity, condition, price, qty, image, buy_price, buy_qty, language`

The audit recommends this export because the full inventory can't be read reliably from the public site. The live site also returns `403` to automated requests, so the catalogue was not scraped.

`tools/seed-singles.mjs` regenerates the sample singles. Product images load from `cdn.baydragon.co.nz` as `_large.jpg`, falling back to `_small.jpg`, then a placeholder. Card art loads from Scryfall, pokemontcg.io and YGOPRODeck.

### How the 11-digit product code is read

`CC BB SS NNNNN`: department (`01` trading cards, `06` board games, `08` miniatures, `10` sports cards), brand / game (`05` Pokémon, `01` Magic, `12` One Piece, `14` From Japan, `99` accessories… the full table is `LEGACY_BRAND` in `core.js`), sub-category (`01` sealed, `02` accessories) and item number. Images come from the same code: `stock/CC/item/BBSSNNNNN_large.jpg`, or `stock/CC/line/<line>_large.jpg` for a stock line.

Any legacy product not in `products.csv` is built as a **listing**: it shows in the shop and has its own page, with "Price on request". When a row with the same `id` is added to `products.csv`, it becomes a full product automatically. Listings without a name are kept out of the sitemap and marked `noindex`.

## Code layout

```
assets/css/site.css        design system (tokens, components, animations) from Shop v3
assets/js/core.js          shared: data helpers, cart + account storage, header/footer, product card
assets/js/<page>.js        one script per page (redirects.js = URL redirect map)
assets/js/events-data.js   weekly schedule + one-off events
data/catalogue.js          generated — do not edit by hand
tools/                     build-data, seed-singles, serve
```

## What still needs a backend

These parts of the audit (sections 6, 7 and 12) can't be done in a static front end. They're mocked now and need the store platform / API behind them:

- **Payments:** card gateway, Afterpay, Laybuy, deposit and balance collection. Checkout stops before any payment and says so.
- **Accounts:** real sign-in, password hashing and migration, password reset emails, 4‑week sessions.
- **Balances:** migrating customer **bonus points, store credit, outstanding pre‑orders and deposits** (critical).
- **Inventory:** live stock and POS sync for the Botany store; backorder handling.
- **Shipping:** courier APIs (NZ Post / CourierPost, Aramex) for live freight quotes and tracking.
- **Emails:** order confirmation, shipping notification, trade‑in confirmation, pre‑order reminders, newsletter platform.
- **Trade‑ins:** buylist pricing rules and payout.
- **Events:** event admin feed, paid tickets, player management, results.
- **Other:** accounting / GST integration, analytics and conversion tracking.

Cart, checkout state, accounts and event registrations are kept in `localStorage` under `bd.*` keys, so the whole flow can be demonstrated. No passwords are stored.
