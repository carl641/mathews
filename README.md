# Mathews Law - home page

A redesign of the Mathews Law home page. Static HTML, CSS and JavaScript with
no build step: open `index.html`, or drop the folder on any host.

```
index.html              the page, with the icon sprite inlined
assets/css/styles.css   tokens, layout, motion
assets/js/main.js       scroll reveal, sticky header, menus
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

Two knobs on `.hero` in `styles.css`:

- `--hero-focus` is the `object-position` for the crop, `50% 0%` by default.
  Lower the second value if the faces sit low in the file and the crop cuts
  them.
- `--hero-travel` is how far the photograph moves against the page on scroll,
  `15%` by default. The image is 120% of the hero's height, so the travel can
  never open a gap under the header. Set it to `0%` to switch the parallax off.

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

## Notes

- Motion is limited to a hero entrance, the hero parallax, a scroll reveal and
  hover feedback. All of it collapses under `prefers-reduced-motion`. There are
  no scroll event listeners anywhere: the parallax is a CSS scroll-driven
  animation, and the reveal and sticky header use `IntersectionObserver`.
  Browsers without scroll-driven animation support get a static hero.
- Fonts are self hosted and preloaded. Nothing is fetched from a third party
  at runtime.
- `LegalService` structured data in the head carries the address, hours and
  aggregate rating.
