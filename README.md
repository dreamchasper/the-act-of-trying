# The Act of Trying

Showcase website for *The Act of Trying*, a surrealism-inspired miniature bedroom diorama.

It opens on an old CRT television that types two lines of narration and flashes into the title. One more click slides the TV away and reveals the diorama, with glowing points that explain each detail. There are separate pages for **The Concept** and **Behind The Scenes**, and everything after the intro can be read in English or Bahasa Melayu.

Built with plain HTML, CSS and JavaScript: no frameworks and no build step needed to run it.

## Files

```
the-act-of-trying/
├── index.html            page structure and all page text (English + Bahasa Melayu)
├── css/
│   ├── style.css         layout, colours, animation
│   └── assets.css        font + images embedded as data (generated, ~1 MB)
├── js/
│   └── script.js         intro sequence, diorama points, pages, language switch
├── source/               original assets used to build css/assets.css
│   ├── tv.png
│   ├── background.png
│   ├── diorama-draft.jpg
│   └── american-typewriter.ttf
└── tools/
    └── build_assets.py   rebuilds css/assets.css from source/
```

## Run it locally

Open `index.html` in a browser. Or serve the folder:

```
python -m http.server 8000
```

then visit http://localhost:8000

## Editing

| What | Where |
|---|---|
| Intro lines on the TV | `js/script.js` → `scenes` |
| Diorama details (English) and point positions | `js/script.js` → `details` (`x` / `y` are % of the photo; leave them out to show a detail in the list only) |
| Diorama details (Bahasa Melayu) | `js/script.js` → `detailsMs` (same order as `details`) |
| Small interface words, page titles | `js/script.js` → `UI` |
| The Concept / Behind The Scenes text | `index.html` → blocks marked `data-lang="en"` and `data-lang="ms"` |
| AI translation disclaimer | `index.html` → `.ai-note` |
| Colours, sizes, animation | `css/style.css` |

### Add the Behind The Scenes video

In `index.html`, find `<div class="video" id="video" data-youtube="">` and put the YouTube video ID between the quotes, for example `data-youtube="dQw4w9WgXcQ"`. Both language versions will show it.

### Swap in the final diorama photo

1. Put the new photo in `source/`. Then, in `tools/build_assets.py`, update `DIORAMA`, `CROP` (the box to keep) and, if the shape changes, `OUT_SIZE`.
2. Run `pip install pillow` once, then `python tools/build_assets.py`.
3. If the shape changed, update `aspect-ratio` on `.frame` in `css/style.css`.
4. Re-check each point's `x` / `y` in `js/script.js`, and add points for the journal and laundry once they are in the photo.

## Links and behaviour

- `#concept` and `#behind-the-scenes` open those pages directly and skip the intro. They're handy for separate QR codes.
- The intro plays once per browser session. A refresh goes straight to the diorama, and **Skip** jumps ahead.
- The chosen language is remembered in the visitor's browser.

## Putting it online

Any static host works: GitHub Pages, Netlify or Vercel. Upload or push the folder as it is. `index.html` must stay at the top level.

## Notes

- **Assets:** images and the font are embedded in `css/assets.css` rather than served as image files, and right-click, drag and save shortcuts are disabled. This stops casual saving, but someone using browser developer tools can still extract them.
- **Font licence:** ITC American Typewriter is a commercial typeface. Make sure you have a licence that covers web use. If this repo is public, consider leaving `source/american-typewriter.ttf` out of it.
- **Translation:** the Bahasa Melayu text was translated with AI assistance, as noted on the site.
