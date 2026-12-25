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

| Part | Value |
|---|---|
| Type | Geist, and Geist Mono for code |
| Ink | `#141014` for text and main buttons |
| Accent | `#d81e5b`, used sparingly |
| Results | Green `#0b8f73` send, amber `#e08a00` caution, red `#d23b30` do not send |

The moving colour field on the website is a small WebGL shader in `website/site.js`. It stops when it is off screen, falls back to a CSS gradient, and stays still for people who ask for less motion.

The test chart on the website uses our own results from December 25, 2026. Undecided answers: 59 of 76, 59 of 80, 47 of 80, 46 of 80, 45 of 80 and 43 of 80. The list sizes per stage and the product screens are examples.
