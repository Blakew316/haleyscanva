# Lilac Studio

A picture editor and banner maker for Mac and iPad, in soft shades of purple.

Live at https://blakew316.github.io/haleyscanva/

## What it does

- **Start fast** – sizes for Instagram, Facebook, YouTube, shop banners, flyers and cards, or any custom size, plus 17 templates in four categories. Any design can be saved as a template of your own.
- **Text** – 62 fonts that ship with macOS and iPadOS, grouped as Sans Serif, Serif, Display, Script & Handwriting and Monospaced. Weight, size, bold, italic, underline, strikethrough, alignment, capitals, spacing, colors, gradients, and eight effects (shadow, lift, outline, hollow, highlight, glow, echo).
- **Photos** – upload, drag in or paste. Crop to fixed proportions, cut to twelve shapes, 16 filters, ten adjustments, tint, border and shadow.
- **Cut-out and bulk color** – remove a plain background, tap an area to erase it or fill it with color, fill a cut-out with one solid color, and change any color everywhere in a design at once.
- **Uploads** – everything uploaded is kept in a library and can be added to any design with one click or tap.
- **Backgrounds** – 30 colors, 24 gradients, 12 patterns in 8 color sets, custom colors and gradients, or a photo. Favorites save to My backgrounds.
- **Elements, stickers and drawing** – 31 shapes, lines and arrows, 86 stickers, and a pen, marker and highlighter.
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

Builds the app and drives it in Chromium (Playwright must be installed) on a desktop screen and an iPad-sized touch screen: every template, font, effect, shape, filter, crop shape, background and export format, plus saving and restoring. A second suite checks the iPad layout: no field is ever behind the keyboard, no label wraps onto a second line, and every window size (full screen, Split View, Slide Over, Stage Manager) keeps the app usable.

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

Built with [Fabric.js](https://fabricjs.com) and Vite.
