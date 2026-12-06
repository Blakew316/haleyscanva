# Lilac Studio

A picture editor and banner maker for Mac and iPad, in soft shades of purple.

Live at https://blakew316.github.io/haleyscanva/

## What it does

- **Start fast** – 30 sizes for social posts, banners, print, business and screens, or any custom size, plus 170 templates in ten categories (social, stories, banners, invitations, cards, flyers, business, holidays, labels, photo). Any design can be saved as a template of your own.
- **Text** – 247 fonts: 185 bundled with the app (so they look the same everywhere and work offline) plus the ones that ship with macOS and iPadOS, grouped as Sans Serif, Serif, Display, Script, Handwriting and Monospaced, with search and recent fonts. 76 font styles restyle the selected text or set the look of the next text added. Weight, size, alignment, capitals, spacing, colors, gradients, 16 effects, adjustable outline and shadow, highlight, curved text and blend modes.
- **Color** – a full color grid, 48 palettes, 54 gradients, a gradient builder with two or three colors (straight or round), saved colors, and color themes that recolor a whole design at once.
- **Photos** – upload, drag in or paste (PNG, JPG, HEIC, WebP, GIF, SVG). Crop to fixed proportions, cut to 29 shapes, 30 filters, ten adjustments, tint, border, shadow and blend modes. Photo frames hold a picture in any shape and can be refilled.
- **Cut-out and bulk color** – remove a plain background, tap an area to erase it or fill it with color, fill a cut-out with one solid color, and change any color everywhere in a design at once.
- **Uploads** – everything uploaded is kept in a library and can be added to any design with one click or tap.
- **Backgrounds** – 30 colors, 54 gradients, 12 patterns in 16 color sets, custom colors and gradients, or a photo. Favorites save to My backgrounds.
- **Elements, stickers and drawing** – 77 shapes, lines and arrows, 29 photo frames, 2,181 searchable icons, 315 stickers, and a pen, marker and highlighter.
- **Arrange** – snapping guides, exact position and size, alignment, even spacing, layer order, grouping, locking, copy and paste style, and a layers list.
- **Export** – PNG, JPG, PDF or SVG, at any pixel size, at 72, 96, 150 or 300 DPI, in full color or grayscale, with an optional transparent background. Copy and Share are offered where the device supports them.
- **Find anything** – ⌘K searches every tool, template and command.
- **Saved automatically** – designs, templates, uploads and backgrounds are stored on the device. “Saved work” downloads a backup file and restores from one.

On iPad, tap to select, drag to move, pinch to zoom, drag with two fingers to move the page, and touch and hold for the options menu.

## Run it

```bash
npm install
```

```bash
npm run dev
```

Then open the address it prints. In Safari on a Mac choose **File → Add to Dock**; on iPad choose **Share → Add to Home Screen**. Either keeps it as its own app and stops the browser from clearing saved work.

`npm run build` produces a static site in `dist/` that can be hosted anywhere.

## iPad app

`ios/` holds an Xcode project that wraps the editor as a full-screen iPad app. Work is stored inside the app, and exports go through the system share sheet (Save Image, Save to Files, AirDrop, Print).

With the iPad connected by cable, unlocked, trusted, and with Developer Mode on:

```bash
./ios/install.sh
```

It builds the editor, signs the app with the Apple Development certificate from Xcode (Settings → Accounts) and installs it. Or open `ios/LilacStudio.xcodeproj`, choose your Team under Signing & Capabilities, pick the iPad and press Run.

## Tests

```bash
npm test
```

Builds the app and drives it in Chromium (Playwright must be installed) on a desktop screen and an iPad-sized touch screen: every template, font, font style, effect, shape, frame, color control, filter, crop shape, background and export format, plus saving and restoring. `ONLY=Text,Colors npm test` runs just the named groups. A second suite checks the iPad layout: no field is ever behind the keyboard, no label wraps onto a second line, and every window size (full screen, Split View, Slide Over, Stage Manager) keeps the app usable.

## Shortcuts

| | |
|---|---|
| ⌘K | Search every tool |
| ⌘Z / ⇧⌘Z | Undo / redo |
| ⌘C ⌘X ⌘V ⌘D | Copy, cut, paste, duplicate |
| ⌥⌘C / ⌥⌘V | Copy / paste style |
| ⌘G / ⇧⌘G | Group / ungroup |
| ⌘] / ⌘[ (add ⌥ for front/back) | Layer order |
| ⌘+ ⌘− ⌘0 ⌘1 | Zoom in, out, fit, actual size |
| Space + drag | Move the page |
| Arrows (⇧ for 10 px) | Nudge |
| T | Add text |
| ⌘E | Export |
| ⌘/ | All shortcuts |

Built with [Fabric.js](https://fabricjs.com) and Vite. Bundled fonts come from [Fontsource](https://fontsource.org) under their open licenses (see `src/fonts/LICENSES.txt`); icons are [Lucide](https://lucide.dev) (ISC). `node scripts/fonts.mjs <folder>` and `node scripts/icons.mjs <folder>` regenerate them from a folder where the `@fontsource/*` packages in `scripts/fonts.json` and `lucide-static` are installed.
