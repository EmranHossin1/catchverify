# CatchVerify

First draft of the website and the customer dashboard. Plain HTML, CSS and JavaScript, with no build step.

| Folder | What it is | Where it goes |
|---|---|---|
| `website/` | Public marketing site | Hostinger, in `public_html` |
| `dashboard/` | Customer dashboard | VPS, on its own subdomain |

Run it locally from this folder: `python3 -m http.server 8000`, then open `http://localhost:8000/website/`.

## What is real in this draft

- **Real:** format, typo, disposable, role and duplicate checks on anything typed or uploaded (`dashboard/checks.js`), filters, the risk slider, CSV export.
- **Sample:** the four lists, daily chart, credits, API keys and team (`dashboard/data.js`).
- **Not built:** sign-in, payments, the API, webhooks and the mailbox check itself. Addresses that need it show "Waiting for server".

## Before launch

1. Set `app` in `website/config.js` to the dashboard's address.
2. Replace the sample answers in `dashboard/api.js` with calls to the server.
3. Confirm the prices. They appear in `website/index.html` and `dashboard/app.js`.
4. Confirm we own the domain used in the API examples (`api.catchverify.com`).
5. Add a privacy policy and terms.
6. Remove the draft note in the website footer and the "Draft with sample data" tag in the dashboard. Check that every promise on the site is true of the finished engine.

## Design

The idea is one shape: an open ring that a dot completes. It is the logo, the status icons, the loader and the evidence ring. Each arc of the evidence ring is one fact. The dot sits in the opening only when the evidence settles the answer.

| Part | Value |
|---|---|
| Type | Mona Sans, and Geist Mono for code |
| Ink | `#16121a` for text and main buttons, on `#f5f4f6` |
| Brand | Pink `#ec1c78` for the dot. Gradient from violet `#5c1a9e` through magenta `#c20f64` to coral `#d93425`, with pale tints of the same colours behind text |
| Results | Green `#0b8f73` send, amber `#e08a00` caution, red `#cf3d22` do not send. Each also has its own icon shape |

`website/aura.js` paints the moving gradient behind the whole page. It follows the pointer, stirs on scroll, and lowers its own resolution on slow devices. Without WebGL the page falls back to flat CSS gradients.

`website/checks.js` is a copy of `dashboard/checks.js`, because the two folders are hosted apart. Change both together.

`website/field.js` draws the opening story: one set of points in WebGL that takes four shapes as the page scrolls. It stops when it is off screen and stays still for people who ask for less motion.

The tool chart uses our own test from December 25, 2026, of 12 tools. Six left most of the list undecided: 59 of 76, 59 of 80, 47 of 80, 46 of 80, 45 of 80 and 43 of 80. About 22 of the 40 domains were catch-all. The sample list of 1,240 and the product screens are examples.
