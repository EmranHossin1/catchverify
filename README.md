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
6. Remove the two "Draft" bars. Check that every promise on the site is true of the finished engine.

## Brand colors

| Color | Hex | Use |
|---|---|---|
| Plum | `#3d0f45` | Main brand color, large areas |
| Pink | `#ff9ccb` | Buttons and the current page, on plum |
| Magenta | `#c4126a` | Stamp and highlights on white |

Blue, amber and red are only for the results: send, send with caution, do not send. The values sit at the top of `website/site.css` and `dashboard/app.css`.

## Motion

The website animates in `website/site.js` and the dashboard in `dashboard/app.css`, with no library. Parts stop when they are off screen, the hero has a pause button, and people who ask their device for less motion get still pages.
