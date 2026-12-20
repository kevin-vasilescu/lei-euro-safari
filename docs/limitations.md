# Limitations

- Prices split across several HTML elements are not detected.
- A single separator followed by exactly three digits is read as thousands, so three-decimal prices (fuel) are not converted.
- Prices in images, canvas, PDFs, shadow DOM and cross-origin frames are not touched.
- Sites that re-render text may flicker.
- Only EUR and RON are supported.
- Reference rates differ from bank and card rates.
- Safari requires you to grant website access.
- Not run in real Safari; the DOM code was checked in Chromium only. iOS is not built.
