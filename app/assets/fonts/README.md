# Fonts

## Allo 1.2.5

The site's text font, by Josh Puckett: <https://github.com/joshpuckett/allo>.
Licensed under the SIL Open Font License (`Allo-OFL.txt`).

The files here are cut down to Latin characters. The variable font has no
italic, so italics use the separate Oblique files.

| Source (`fonts/webfonts/`)   | Output                             | Used for              |
| ---------------------------- | ---------------------------------- | --------------------- |
| `AlloVariableFriendly.woff2` | `AlloVariableFriendly-latin.woff2` | Upright text, 100–900 |
| `Allo-Oblique.woff2`         | `Allo-Oblique-latin.woff2`         | Italics               |
| `Allo-BoldOblique.woff2`     | `Allo-BoldOblique-latin.woff2`     | Bold italics          |

To rebuild one (needs Python with `fonttools` and `brotli`):

```bash
python3 -m fontTools.subset <source> --flavor=woff2 --layout-features='*' \
  --unicodes="U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212,U+2215" \
  --output-file=<output>
```

## Rock Salt

Used only for the "DVal" logo in the nav bar.
