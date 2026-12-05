# Lilac Studio

A picture editor and banner maker for the Mac, in soft shades of purple.

## What it does

- **Start fast** – sizes for Instagram, Facebook, YouTube, shop banners, flyers and cards, or any custom size, plus eight ready-made templates.
- **Text** – 24 fonts that ship with macOS (SF Pro, New York, Didot, Snell Roundhand and more), with size, weight, alignment, colour, gradients, spacing and shadow.
- **Photos** – upload, drag in or paste. Crop, round the corners, apply filters, adjust brightness, contrast, saturation, warmth and blur, or set a photo as the background.
- **Elements and stickers** – shapes with fills, gradients and borders, and emoji stickers.
- **Arrange** – snapping guides, alignment, layer order, grouping, locking, a layers list and a right-click menu.
- **Export** – PNG or JPG at 1×, 2× or 3×, with an optional transparent background.
- Designs save automatically in the browser on the Mac they were made on.

## Run it

```bash
npm install
```

```bash
npm run dev
```

Then open the address it prints. In Safari, choose **File → Add to Dock** to keep it as its own app.

`npm run build` produces a static site in `dist/` that can be hosted anywhere.

## Shortcuts

| | |
|---|---|
| ⌘Z / ⇧⌘Z | Undo / redo |
| ⌘C ⌘X ⌘V ⌘D | Copy, cut, paste, duplicate |
| ⌘G / ⇧⌘G | Group / ungroup |
| ⌘] / ⌘[ (add ⌥ for front/back) | Layer order |
| ⌘+ ⌘− ⌘0 | Zoom in, out, fit |
| Space + drag | Pan |
| Arrows (⇧ for 10 px) | Nudge |
| T | Add text |
| ⌘E | Export |

Built with [Fabric.js](https://fabricjs.com) and Vite.
