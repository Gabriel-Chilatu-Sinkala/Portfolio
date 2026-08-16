# Portfolio — Chilatu Gabriel Sinkala

Personal portfolio site. Implementation of the Claude Design project
*Chilatu Sinkala - Portfolio*.

Static HTML/CSS/JS — no build step, no dependencies. Open `index.html`, or serve
the folder with any static server, and it runs.

```bash
python -m http.server 8000
# → http://127.0.0.1:8000
```

## Files

| Path | Purpose |
| --- | --- |
| `index.html` | Markup for all four pages (Home, About, Work, Contact) |
| `styles.css` | Design tokens, components, responsive rules |
| `app.js` | Routing, theme, reveal animations, project filter, contact form |
| `assets/portrait.png` | Portrait, 700×700 |
| `assets/portrait.webp` | Same image at ~10% of the size; the PNG is the fallback |

## How it works

**Routing** is hash based (`#/home`, `#/about`, `#/work`, `#/contact`). All four
pages ship in the HTML and are toggled with the `hidden` attribute, so every page
is linkable, works with browser back/forward, and is present for crawlers.

**Theme** is stored in `localStorage` under `cgs-theme` and applied by a small
inline script in `<head>` before first paint, so a dark-theme visitor never sees
a flash of light. All colours come from the custom properties on `:root` /
`:root[data-theme="dark"]` in `styles.css`.

**Reveal animations** use one `IntersectionObserver`; elements opt in with
`data-reveal` and are unobserved once shown. Under
`prefers-reduced-motion: reduce` the observer is skipped and everything renders
visible immediately.

**Project cards** are a disclosure pattern: the project name is a real `<h3>`
containing the toggle button, and the button's `::after` stretches over the card
so clicking anywhere opens the case study. One card is open at a time.

## Contact form

There is no backend. By default the form validates, then hands the message to
the visitor's mail client via `mailto:`.

To post it to a real endpoint instead (Formspree, Netlify Forms, your own API),
set the constant at the top of `app.js`:

```js
var CONTACT_ENDPOINT = 'https://formspree.io/f/xxxxxxx';
```

It will `POST` JSON as `{ name, email, message }` and fall back to a visible
error message if the request fails.

## Still to fill in

- **Project screenshots.** The six cards use a striped `project shot`
  placeholder. Replace `.project-shot` with an `<img>` per project.
- **Craftline.** The About page carries the design's own
  `[Craftline description to be added]` marker.

## Note on the portrait

The design project's `assets/portrait.png` could only be retrieved to 256 KiB
(the API's per-file read cap), so it arrived truncated. It is a plain square crop
of `uploads/portrait-*.jpeg`, so it was rebuilt from that full-resolution source:
crop `(101, 120)` at 349×349, resized to 700×700. The recovered top of the
original PNG matches the rebuild, so it is the same image.

## Browser support

Modern evergreen browsers. Uses `aspect-ratio`, `backdrop-filter`, CSS custom
properties, `IntersectionObserver`, and `<picture>`/WebP.
