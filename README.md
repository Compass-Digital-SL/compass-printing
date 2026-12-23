# Makeready: professional printing press

Landing page for a fictional printing company, by Compass Digital. Static HTML, CSS and JavaScript modules with no build step or dependencies.

Live: https://compass-printing.vercel.app

## Run locally

Serve the folder with any static server, for example `npx serve .` Opening `index.html` straight from disk will not work, because the scripts are modules and paths start at the site root.

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | The landing page |
| `privacy.html`, `terms.html`, `404.html` | Plain pages |
| `css/base.css` | Colours, type, buttons, header, footer |
| `css/sections.css` | Every section of the landing page |
| `css/quote.css` | Quote form and job ticket |
| `js/config.js` | Settings, products, sizes, papers, finishes, industries |
| `js/quote.js` | Quote form, file check, job ticket |
| `js/finish.js` | The lamp that shows each finish (WebGL, with a still image as fallback) |
| `js/sheets.js` | Industry press sheets and the artwork guide |
| `js/main.js` | Navigation, work filters, newsletter, scroll effects |

## Connecting the quote form

The form checks every answer in the browser and sends nothing. At the end it says so and offers a copy of the specification. Chosen files are checked for type and size and never leave the browser. To go live:

1. Set `CONFIG.quoteEndpoint` in `js/config.js` to a URL that accepts a `multipart/form-data` `POST`. Each filled row of the review step arrives as a field under its label (`Product`, `Size`, `Quantity`, `Email` and so on). Artwork arrives as `file`. The page reports success only after a 2xx answer, and shows an error otherwise.
2. Validate everything again on the server. Check the real file type, limit the size, scan uploads and add spam protection. Browser checks are a convenience, not a safeguard. Many serverless hosts cap request bodies well below 50 MB, so large artwork may need a direct upload to storage.
3. Remove the "Demonstration only" note in the artwork step of `index.html`.
4. Set `CONFIG.newsletterEndpoint` the same way. It receives one field, `email`.
5. Update `privacy.html` and `terms.html` with reviewed policies.

The site never shows a price. A person should price each job.

## Replacing sample content

- **Contact details:** phone, email and address are placeholders. Search `index.html` for "to be added".
- **Artwork figures:** bleed, safe margin and resolution are common starting points, not a real press specification. Change `ARTWORK` in `js/config.js`.
- **Products, sizes, papers and finishes:** change `PRODUCTS` in `js/config.js`. The form and the job ticket follow.
- **Testimonials:** the three quotes were written for this page and are labelled as samples. Swap in verified reviews, then remove the `.stories-note` line.
- **Work gallery:** every brand shown is invented. Replace the images and the "Sample work" labels with real jobs, with each client's permission.
- **Workshop photos:** stock images, not this company's premises. See `CREDITS.md`.
- **Address:** if the domain changes, update the canonical and Open Graph links in the HTML files, plus `robots.txt` and `sitemap.xml`.

See `DESIGN.md` for the visual system.
