import localFont from 'next/font/local';

/**
 * Fontsource supplies versioned files through npm; next/font/local adds
 * preload tags and metric-adjusted fallbacks without contacting Google during
 * the build. Keep these paths on the Latin variable files so adding a family
 * does not silently preload every script Fontsource ships.
 */
export const inter = localFont({
  // The `opsz` file carries the optical-size axis beside weight; browsers pick
  // the cut from the font size unprompted.
  src: '../node_modules/@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2',
  variable: '--font-inter',
  weight: '100 900',
  style: 'normal',
  display: 'swap',
  fallback: ['Helvetica Neue', 'Arial'],
  adjustFontFallback: 'Arial',
});

export const newsreader = localFont({
  src: '../node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-normal.woff2',
  variable: '--font-newsreader',
  weight: '200 800',
  style: 'normal',
  display: 'swap',
  fallback: ['Georgia', 'Times New Roman'],
  adjustFontFallback: 'Times New Roman',
});

export const jetbrainsMono = localFont({
  src: '../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
  variable: '--font-jetbrains',
  weight: '100 800',
  style: 'normal',
  display: 'swap',
  // A monospaced face stands in for a monospaced one, so text set in the
  // fallback breaks where the web font will: `JetBrains Mono Fallback` is
  // Menlo sized to this font's advance (`app/styles/tokens/typography.css`),
  // and Courier New shares that advance as it is. Arial, the only sans-serif
  // `adjustFontFallback` offers, matches the average width of some text and
  // the actual width of none.
  fallback: ['JetBrains Mono Fallback', 'Courier New'],
  adjustFontFallback: false,
});

/**
 * Long-form writing is the only current surface that uses authored italics.
 * Its separate route-level instance avoids preloading a 64 KB face on every
 * page while preserving a real italic rather than browser synthesis.
 */
export const newsreaderItalic = localFont({
  src: '../node_modules/@fontsource-variable/newsreader/files/newsreader-latin-wght-italic.woff2',
  variable: '--font-newsreader-italic',
  weight: '200 800',
  style: 'italic',
  display: 'swap',
  preload: false,
  fallback: ['Georgia', 'Times New Roman'],
  adjustFontFallback: 'Times New Roman',
});
