# Money Simple

Free money calculators and plain-language guides for young Indians.
A plain HTML, CSS and JavaScript site. No build step, no frameworks, no dependencies.

Author: Santosh Mali ([@iamsantoshmali](https://x.com/iamsantoshmali))

## What is on the site

- Calculators: SIP, EMI, FD, emergency fund, inflation
- Guides: emergency fund, SIP basics, direct vs regular mutual funds
- Pages: about, disclaimer, 404

## Files

All files sit in one folder. There are no sub-folders, so they can be uploaded from a phone.

| File | What it does |
| --- | --- |
| `index.html` | Home page with the live SIP statement |
| `calculators.html`, `guides.html` | Index pages |
| `*-calculator.html` | One page per calculator |
| `guide-*.html` | One page per guide |
| `about.html`, `disclaimer.html`, `404.html` | Info pages |
| `style.css` | All styling |
| `calc.js` | All calculator maths |
| `favicon.svg`, `robots.txt` | Site icon and crawler rules |

## Hosting

Hosted on Vercel, connected to this GitHub repo.

- Framework Preset: Other
- Build Command: empty
- Output Directory: empty

Every commit to the main branch redeploys the site in about a minute.

## How to edit

1. Open the file on GitHub and tap the pencil icon.
2. Change the text and tap Commit changes.
3. Vercel updates the live site by itself.

Tips:

- Change the look in `style.css`. Colours are set once at the top of the file.
- Change calculator maths only in `calc.js`.
- To add a page, upload a new `.html` file and link to it from the other pages.

## Calculator formulas

- SIP: future value = P x (((1+i)^n - 1) / i) x (1+i), where i = annual rate / 12 / 100 and payment is at the start of each month
- EMI: P x r x (1+r)^n / ((1+r)^n - 1), where r is the monthly rate
- FD: P x (1 + r/m)^(m x t), where m is compounding periods per year
- Emergency fund: monthly expenses x months of cover
- Inflation: future cost = today's cost x (1 + rate)^years

Results are estimates. Returns in the guides are illustrative, not promised.

## Rules for content

- No product, stock, fund or coin recommendations
- No guaranteed returns
- State the assumptions behind every number
- Keep the disclaimer page linked from every page

## Disclaimer

For education only. Not investment, tax or legal advice.
