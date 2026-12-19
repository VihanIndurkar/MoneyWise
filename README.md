# MoneyWise — Pocket Money and Savings Tracker

A responsive, browser-based student finance tracker. MoneyWise helps students record money received and spent, understand spending categories, and plan progress toward a dated savings goal.

## Features
- **F1 — Add an entry:** records date, money in/out, category, positive rupee amount and optional note. Checks required fields, valid calendar dates, future transaction dates and positive amounts.
- **F2 — Saved history:** stores entries in browser `localStorage`; history remains after refresh/reopening on the same browser and device. Newest entries appear first.
- **F3 — Edit and delete:** edit or remove any record; totals, chart, goal progress and alerts recalculate immediately.
- **F4 — Filter/search:** search notes/categories and filter by category, from-date and to-date.
- **F5 — Goal and dashboard:** income, expenses, balance, category doughnut chart, editable savings goal and progress bar.
- **F6 — Smart alerts:** calculates the daily amount needed to reach a dated goal and identifies the category with the largest spending share.
- Mobile responsive layout, fictional starter data, reset-demo control, no login or backend.

## Run locally
Open `index.html` in a modern browser. For best results, use a local static server or deploy the folder as a static site. No build step is required.

## Deploy with GitHub Pages
1. Create a **public** GitHub repository (for example `moneywise`).
2. Upload `index.html`, `style.css`, `app.js`, and this `README.md` to the repository root.
3. Open **Settings → Pages**. Under Build and deployment, select **Deploy from a branch**, choose `main` and `/ (root)`, then save.
4. Wait for the Pages URL to appear. Open it in a private/incognito window and test adding, editing, deleting, filtering and refreshing.
5. Keep the repository public and the Pages site live through the event's required date.

## Data and privacy
- The app uses fictional demo transactions only.
- Records are saved in the browser's `localStorage`; they are not uploaded to a server.
- Data is specific to the browser/device. Clearing browser site data or using another browser/device will not carry records over.
- Do not enter real personal or financial details in a public demo.

## Tools and technologies used
- HTML5
- CSS3 (responsive layout; Google Fonts stylesheet: DM Sans and Manrope)
- Vanilla JavaScript (ES6+)
- Browser `localStorage` API
- HTML Canvas 2D API for the spending chart
- ChatGPT (OpenAI) for AI-assisted project planning, code generation and documentation

No external JavaScript libraries, app builder, API key, login, or backend service is required.

## Screenshots
Add screenshots of the live app here before final submission:
- `screenshots/dashboard.png`
- `screenshots/transactions.png`

## Known scope
The tracker stores information locally in the browser. It is designed as a simple personal learning/demo tool, not as a bank account, payment service, or financial product.
