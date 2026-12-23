# India Foundation for Creativity: website

Plain static site: HTML, CSS and JavaScript. No build step, no dependencies.

- Pages: `index`, `about`, `research`, `workshops`, `programs`, `art`, `404`
- `assets/style.css`: all styling
- `assets/main.js`: shared behaviour, home, about, workshops, programs
- `assets/research.js`, `assets/studio.js`: the Research drawings and the Art studio
- `work.html` and `support.html` only redirect from the first draft. They can be deleted.

## Preview
Double-click `preview.bat`, or use Live Server in VS Code.

## Before launch
- Confirm consent for every photo showing children, and for the names signed on the portraits.
- `assets/logo.svg` was traced from a screenshot. Replace it with the original artwork if you have it.
- Once the domain is known, make the `og:image` addresses absolute so link previews work.

## Type
Gill Sans is used where the visitor has it. Everyone else gets Gillius ADF No2 by Arkandis Digital Foundry
(GPL v2 or later with font exception, https://arkandis.tuxfamily.org), in `assets/fonts`. The files there are
modified: the automatic ae and oe joined letters were removed, and the format was converted to WOFF2.
