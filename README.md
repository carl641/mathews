# Mathews Law - home page

A redesign of the Mathews Law home page. Static HTML, CSS and JavaScript with
no build step: open `index.html`, or drop the folder on any host.

```
index.html              the page, with the icon sprite inlined
assets/css/styles.css   tokens, layout, motion
assets/js/main.js       scroll reveal, sticky header, menus, headline split,
                        pointer light, live open/closed state
assets/fonts/           Playfair Display and Geist, latin subsets, self hosted
assets/img/icons.svg    icon sprite source (Phosphor Icons, MIT)
```

## What carried over from the current site

Brand navy and gold, the wordmark, the five practice areas and their copy
voice, the phone number, address, hours, review score, and the Alabama Bar
disclaimer. The five practice area links keep their existing labels and slugs;
they are grouped under a `Practice Areas` menu so the bar holds one line.

## Theme

Deep navy is the default. A light theme ships under
`prefers-color-scheme: light`. Brand surfaces (header, hero, the credentials
strip, the why section, the footer) stay navy in both so the identity holds.
The accent gold deepens to `#7d5f1a` on light surfaces, where the brand gold
would fail WCAG AA as text.

## Hero

The photograph runs the full width of the section and is cropped to fill, so
its top is flush with the header at every screen size and the copy sits in the
bottom band, clear of the faces. A gradient scrim over it keeps the headline,
paragraph and buttons above WCAG AA against any photograph, verified against a
solid white frame as the worst case.

Three knobs on `.hero` in `styles.css`:

- `--hero-focus` is the `object-position` for the crop, `50% 0%` by default.
  Lower the second value if the faces sit low in the file and the crop cuts
  them.
- `--hero-travel` is how far the photograph moves against the page on scroll,
  `15%` by default. The image is 120% of the hero's height, so the travel can
  never open a gap under the header. Set it to `0%` to switch the parallax off.
- `--hero-drift` is how far the photograph leans against the pointer, `10px`
  by default. The image is inset by a tenth more than this on all four sides,
  so the drift cannot open a gap either. Set it to `0px` to switch the hover
  parallax off, which also removes the inset.

The two parallaxes stack rather than compete: the scroll travel animates
`transform` and the pointer drift writes `translate`, which the browser
applies as separate steps. The drift is pointer-driven only, so it is absent
on touch screens and under `prefers-reduced-motion`, where the crop returns
to exactly what it would have been without either effect.

## Images to supply

The hero points at the firm's own artwork on the Hibu CDN. Three further slots
are marked with comments in `index.html` and render as brand panels until they
are filled:

| Slot | Where | Suggested size |
| --- | --- | --- |
| Personal injury | tall bento cell, `.area--feature` | 900 x 1200 |
| Real estate | wide bento cell, `.area--photo` | 1200 x 700 |
| Video poster | about section, `.video` | 1280 x 800 |

Uncomment the `<img>` inside each slot and set `src` and `alt`.

## Client quotes

The reviews section leads with the real aggregate. A commented card template
sits below it in `index.html`. Paste approved quotes into copies of that block,
three lines each, with a first name and the matter type.

## Motion and interaction

- The hero headline surfaces word by word, rising out of a blur, under a gold
  rule that draws itself in. Without JavaScript the headline enters as one
  block instead.
- The hero photograph leans a few pixels against the pointer as it crosses
  the hero, on a long ease so it trails the cursor rather than tracking it.
  See the Hero section above for how it composes with the scroll parallax.
- A gold hairline along the bottom of the sticky header tracks reading
  progress. It is a CSS scroll-driven animation, stays available under
  `prefers-reduced-motion` (like a scrollbar, it only moves with the
  visitor's own scrolling), and simply never appears in browsers without
  `animation-timeline` support.
- The practice area cells carry a patch of gold light that follows the
  pointer, plus a drawn underline on the title. Keyboard focus gets the same
  lift, light, and underline as hover. The light needs a real hovering
  pointer, so touch screens never see it.
- Drawn-in details ride the scroll reveal: the rules above each reason in the
  why section sweep across, the review stars land one at a time, the 4.5
  sharpens into focus, and the underline beneath the urgent phone number
  draws itself.
- The play control on the video panel breathes a slow gold halo so the one
  pressable thing on the panel reads as pressable.
- The utility bar shows a live open/closed chip ("Open now, until 5:00 pm")
  computed from the firm's Central-time hours. It only exists when scripting
  runs, so the static page never shows a stale answer.

## Notes

- Everything decorative collapses under `prefers-reduced-motion`, and every
  reveal style is scoped to `html.js` (set by an inline script), so a visitor
  without JavaScript gets the complete, static page. There are no scroll
  event listeners anywhere: the parallax and the progress hairline are CSS
  scroll-driven animations, and the reveal and sticky header use
  `IntersectionObserver`. Browsers without scroll-driven animation support
  get a static hero and no progress line.
- Fonts are self hosted and preloaded. Nothing is fetched from a third party
  at runtime.
- `LegalService` structured data in the head carries the address, hours and
  aggregate rating.
