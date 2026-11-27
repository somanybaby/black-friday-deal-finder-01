[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/somanybaby/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/somanybaby/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# Black Friday Deal Finder 2026

A static deal-finder site of real Black Friday and Cyber Monday deals, each
checked by hand against a store page or a published deals roundup. Every deal
carries its product, its store, a link to it there, the sale price, the usual
price, when the price was checked — and a signal that says whether the deal
is really a deal.

**17 deals** across 4 categories (Tech, TV, Home & Kitchen, Toys & Gaming)
and 4 stores (Amazon, Best Buy, Walmart, Target), checked **27 Nov 2026,
16:00 CST (Beijing)**. Average discount **41% off**; deepest cut the
Shark HydroVac at Walmart, **$129, was $299 (−57%)**.

## The “is it really a deal” signal

A “70% off” tag means nothing on its own — a store can raise the “was”
price first. So each deal carries one of three verdicts, with its evidence
on the deal's page:

- **REAL DEAL — lowest we have seen**: the price matches or beats the lowest
  price the sources tracked this season (12 of the 17 deals).
- **GOOD DEAL — a solid cut**: a real 20–30% cut on an item that rarely
  drops (MacBook Air M5, KitchenAid mixer, PS5 Slim).
- **MODEST — small cut**: the cut is real but small — buy only if you
  already wanted it (Sony XM6 at 18% off, Switch 2 bundle at 9% off).

How a deal earns its verdict is spelled out on the site itself (`#/method`).

## Run it

```sh
node main.ts                                  # writes /output
MAKEFUN_OUTPUT_DIR=out node main.ts           # writes out/
node serve.ts                                 # serves app/ on http://localhost:8080
```

Node 22 or later, standard library only, nothing to install. `main.ts`
validates `deals.json` (17 deals, ≥3 categories, ≥4 stores, every price
below its usual price, every link on one of the four stores), generates
`app/data.js` from it, copies `app/` and `screenshots/`, and writes
`dossier.json` last with the vendored make.fun library
(`vendor/makefun-frontend.ts`). The run is fully deterministic: repeated
runs on the same `deals.json` produce byte-for-byte identical files
(verified — see VERIFICATION.md).

## The site

`app/` is plain static files — open `app/index.html` in a browser, no build
step, no network request:

- search across product, store and category
- filter by category (chips), by store, by minimum discount (0/20/30/40/50%)
- sort by biggest % off, biggest $ saving, or lowest price
- one page per deal (`#/deal/<id>`) with the evidence for its verdict and a
  link to its source roundup
- a method page (`#/method`) that states how a deal is checked
- responsive: desktop grid, single column on a phone

## Data sources and check time

Every price was verified on **27 Nov 2026** against a source dated
21–26 Nov 2026, named per deal in `deals.json` (`source` and `source_url`):

- 9to5Mac Black Friday live blog (AirPods Pro 3, MacBook Air M5, AirTag 2)
- Yahoo Shopping editors' roundup, 22 Nov (Bose, Beats, Dyson, Roomba, Crock-Pot)
- AppleInsider Black Friday OLED roundup, 21 Nov (LG B6E 65", Samsung S90H)
- Best Buy product page, SKU 6680628 (LG B6E 55")
- BeeBulletin Black Friday 2026 table (TCL TV, Switch 2 bundle)
- Topsave Black Friday deals, 26 Nov (Shark HydroVac, KitchenAid)
- ByteTechLab early Black Friday tech deals (Sony XM6)

Prices move fast in Black Friday week — each deal links to the store so a
shopper can re-check the live price. Store links go to the store's own
search for the exact product, except the LG B6E 55" TV, which links to its
Best Buy product page. The site earns nothing from the links.

## Screenshots

4 JPEGs under `screenshots/` (see `shots.json` for the views): the board at
desktop size, the board filtered to TV deals at 40% off or more, one deal
page, and the board at phone size (390×844). All are real renders of the
site's own code, taken with Playwright against a local server.
