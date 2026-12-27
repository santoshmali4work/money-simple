# Money Simple

Free money calculators and plain-language financial guides for everyday questions in India.

A lightweight static site built with HTML, CSS and vanilla JavaScript. No framework, build step or package dependencies.

Author: Santosh Mali ([@iamsantoshmali](https://x.com/iamsantoshmali))

## What is on the site

### Calculators
- Combined investment calculator: SIP, STP and SWP
- EMI, fixed deposit (FD), emergency fund and inflation calculators
- Legacy standalone SIP, STP and SWP calculator URLs remain available

### Guides
- Budgeting basics
- Credit score
- Cyber safety
- Direct vs regular mutual funds
- Diversification
- Emergency fund
- Health insurance
- IPO basics
- Quiet money milestones
- SIP basics
- STP basics
- SWP basics
- Term insurance

### Information pages
- Home, calculators directory and guides directory
- About, Contact Us, Disclaimer and Advertise & Partnerships
- Custom 404 page and offline fallback page

## Project files

All files are in the repository root.

| File or pattern | Purpose |
| --- | --- |
| `index.html` | Homepage and quick SIP estimate |
| `calculators.html`, `guides.html` | Directories |
| `*-calculator.html` | Calculator pages |
| `investment-calculator.html` | Combined SIP, STP and SWP calculator |
| `guide-*.html` | Financial education guides |
| `about.html`, `contact.html`, `disclaimer.html`, `advertise.html` | Site information and disclosures |
| `404.html`, `offline.html` | Not-found and offline pages |
| `calc.js` | Calculator formulas and browser-side rendering |
| `investment-tabs.js` | Combined calculator tabs |
| `style.css` | Site-wide styling |
| `register-sw.js`, `sw.js` | Service-worker registration and offline caching |
| `manifest.webmanifest`, `money-simple-icon.svg`, `money-simple-share-icon.svg`, `favicon.svg` | Install and browser icons |
| `robots.txt`, `sitemap.xml` | Search crawler instructions and sitemap |
| `vercel.json` | Hosting headers and security configuration |
| `.github/` | Repository automation and security workflows |

## Hosting

Production domain: https://moneysimple.in (registered and managed through Hostinger). Hosted on Vercel and connected to this GitHub repository. The legacy https://money-simple.vercel.app address redirects permanently to the production domain.

- Framework preset: Other
- Build command: none
- Output directory: repository root
- Commits to `main` trigger production deployments.

## How to edit

1. Open the relevant file in GitHub.
2. Make the change and commit it to a feature branch.
3. Open a pull request and check its Vercel preview.
4. Merge only after reviewing the preview.

## Calculator formulas and assumptions

- **SIP:** monthly rate = `(1 + annual rate)^(1/12) - 1`; each contribution is added at the start of the month and earns that month's assumed return. Annual SIP step-up, if used, is applied every 12 months.
- **STP and SWP:** monthly rate = `(1 + annual rate)^(1/12) - 1`; returns are applied monthly and transfers or withdrawals occur at month-end.
- **EMI:** `P × r × (1+r)^n / ((1+r)^n - 1)`, where `r` is the monthly interest rate and `n` is the number of monthly payments. A zero-rate loan is handled separately.
- **FD:** `P × (1 + r/m)^(m × t)`, where `m` is the number of compounding periods per year.
- **Emergency fund:** monthly expenses × months of cover, less eligible savings already set aside.
- **Inflation:** future cost = today's cost × `(1 + rate)^years`.

For SIP, STP and SWP, the entered annual rate is treated as an **effective annual rate** and converted to an equivalent monthly rate. All outputs are illustrations, not forecasts or guarantees. Actual market returns fluctuate and may be negative. Taxes, fees and exit loads are excluded where noted in the calculators.

## Editorial and privacy principles

- No stock, fund, coin or product recommendations.
- No guaranteed-return claims.
- State the assumptions and limitations behind every estimate.
- Calculator inputs are processed in the browser by the calculator code.
- Vercel Web Analytics separately measures aggregated site-usage information; see the Privacy and Analytics section on the Disclaimer page.
- Label sponsored content and disclose material commercial relationships.
- Keep the Disclaimer page accessible from site pages.

## Security

Security headers are configured in `vercel.json`. GitHub security automation is maintained under `.github/`. Review deployment previews and workflow results before merging changes.
