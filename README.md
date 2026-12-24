# India Foundation for Creativity: website

Plain static site: HTML, CSS and JavaScript. No build step, no dependencies.

- Pages: `index`, `about`, `what-we-do`, `inspire`, `404`
- `assets/style.css`: all styling
- `assets/main.js`: What we do. Opens an event from its card, and enlarges photos.
- `assets/slides.js`: previous and next on Inspire.
- `assets/studio.js`: the drawing paper on Inspire. `assets/research.js`: the moving lines below it.
- `assets/enquiry.js`: the enquiry window, for Donate in the footer and the buttons on Inspire. FormSubmit delivers each message to info@opolis.in. **Send one test from the live site first and click the activation link that arrives there**; nothing is delivered before that.
- `programs`, `workshops`, `art`, `research`, `work`, `support` and `what-we-can-do` only redirect, so old links keep working.

## Preview
Double-click `preview.bat`, or use Live Server in VS Code.

## Before launch
- `assets/logo.svg` was traced from a screenshot. Replace it with the original artwork if you have it.
- Once the domain is known, make the `og:image` addresses absolute so link previews work.

## Type
Gill Sans is used where the visitor has it. Everyone else gets Gillius ADF No2 by Arkandis Digital Foundry
(GPL v2 or later with font exception, https://arkandis.tuxfamily.org), in `assets/fonts`. The files there are
modified: the automatic ae and oe joined letters were removed, and the format was converted to WOFF2.
