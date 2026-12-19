import { BOOT_SCRIPT } from "@/lib/boot-once";

/**
 * UX-7: the loading screen. The Xplaind X, drawn as three blades that fly in, lock together and
 * catch a sweep of light while a teal bar fills beneath, the way the favicon is built. It is
 * server-rendered markup, so it is on screen from the first paint, before any script runs;
 * PageLoaderControl then hides it once the page is ready. AQ-5: it shows once per browser session
 * (the inline script below hides it before paint on every later page), and page changes show only
 * the thin top bar (UX-2) and the page's own placeholder. It never takes taps (pointer-events: none),
 * and under reduced motion the X stays still and only fades.
 */
export function PageLoader() {
  return (
    <>
      {/* The inline script may set data-state before React hydrates, so the attribute can differ. */}
      <div id="xp-splash" className="xp-splash" data-state="boot" aria-hidden="true" suppressHydrationWarning>
        <svg className="xp-mark" viewBox="84 104 346 300" width="140" height="121" focusable="false">
          <defs>
            <clipPath id="xp-mark-clip">
              <path d={BLADES.long} />
              <path d={BLADES.top} />
              <path d={BLADES.bottom} />
            </clipPath>
            <linearGradient id="xp-mark-sheen" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#7fd1c7" stopOpacity="0" />
              <stop offset="0.5" stopColor="#7fd1c7" stopOpacity="0.95" />
              <stop offset="1" stopColor="#7fd1c7" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g className="xp-blades">
            <path className="xp-blade xp-blade-long" d={BLADES.long} />
            <path className="xp-blade xp-blade-top" d={BLADES.top} />
            <path className="xp-blade xp-blade-bottom" d={BLADES.bottom} />
          </g>
          <g clipPath="url(#xp-mark-clip)">
            <rect className="xp-sheen" x="60" y="110" width="150" height="220" fill="url(#xp-mark-sheen)" />
          </g>
          <rect className="xp-bar-track" x="183.75" y="367" width="146.25" height="25" rx="12.5" />
          <rect className="xp-bar-fill" x="183.75" y="367" width="146.25" height="25" rx="12.5" />
        </svg>
        {/* FUN-4: one dry line at a time under the mark, drawn by CSS (globals.css .xp-lines). It is generated
            text, not page text, because the splash fades in over the old page and half-faded text fails contrast checks. */}
        <span className="xp-lines text-sm text-zinc-600 dark:text-zinc-400" />
      </div>
      {/* AQ-5: already seen in this session, so hide it before the first paint. */}
      <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      {/* Without scripts nothing would ever hide it. */}
      <noscript>
        <style>{".xp-splash{display:none}"}</style>
      </noscript>
    </>
  );
}

/**
 * The X in three pieces, in a 512-unit drawing: the long blade and the two short tips. Traced from the
 * owner's master logo file (17 Nov 2026), so the loader is exactly the brand mark. Do not redraw by hand.
 */
const BLADES = {
  long: "M 112.06 119.63 C 105.52 119.71 105.38 119.72 104.78 120.28 C 103.9 121.11 104.85 122.24 110.75 127.31 C 114.63 130.64 117.23 132.94 120.69 136.07 C 126.79 141.59 134.12 148.02 139.31 152.37 C 143.5 155.89 146.06 158.1 150.44 162 C 158.31 169.01 161.41 171.71 167.12 176.51 C 170.87 179.65 177.45 185.38 182.06 189.5 C 187.1 194.01 189.13 195.38 195.48 198.55 C 202.25 201.94 205.52 203.08 216.44 205.88 C 223.97 207.8 226.76 208.72 231.54 210.82 C 238.81 214.03 246.24 219.07 251.26 224.21 C 257.12 230.2 261.02 235.64 268.69 248.56 C 276.56 261.83 277.02 262.54 283.44 271.38 C 288.14 277.86 288.85 278.8 290.35 280.62 C 291.85 282.44 298.64 289.23 307.25 297.52 C 310.93 301.06 315.62 305.61 317.69 307.62 C 323.1 312.91 324.23 313.8 327.41 315.31 C 331.89 317.43 335.33 318.52 338.75 318.9 C 340.48 319.09 394.14 319.09 403.46 318.9 C 412.21 318.72 412.22 318.9 403.12 310.81 C 397.84 306.11 393.98 302.73 389.25 298.69 C 387.08 296.84 384.13 294.28 382.69 293 C 381.24 291.72 378.97 289.72 377.62 288.56 C 376.28 287.39 373.67 285.12 371.81 283.5 C 368.59 280.69 367.58 279.82 361.56 274.69 C 360.12 273.45 357.19 270.93 355.06 269.07 C 352.93 267.22 350.57 265.17 349.81 264.51 C 347.44 262.46 345.63 260.87 343.81 259.25 C 338.69 254.68 333.56 250.67 328.21 247.07 C 323.2 243.7 322.53 243.33 308.17 236.15 C 291.89 228.01 290.26 227.08 284.32 222.63 C 273.41 214.43 264.96 205.76 250.56 187.95 C 245.62 181.84 244.84 180.87 242.25 177.62 C 239.54 174.22 237 171.22 234.5 168.5 C 230.53 164.18 218.46 151.55 211.01 143.94 C 208.59 141.46 204.01 136.77 200.83 133.52 C 193.64 126.14 192.31 125.04 188.11 122.95 C 183.36 120.58 179.84 119.79 173.31 119.62 C 168.74 119.5 121.89 119.51 112.06 119.63",
  top: "M 342.88 119.5 C 337.29 119.6 337.01 119.63 334 120.45 C 326.06 122.61 323.72 124.07 314.75 132.51 C 313.34 133.83 310.61 136.38 308.69 138.17 C 306.76 139.96 303.92 142.61 302.38 144.06 C 299.28 146.96 293.49 152.28 289.5 155.88 C 288.1 157.15 285.23 159.79 283.13 161.75 C 281.03 163.71 278.16 166.35 276.75 167.62 C 270.07 173.66 267.26 176.35 266.88 177.12 C 266.47 177.91 266.57 178.69 267.15 179.4 C 268.59 181.15 275.16 187.6 280.32 192.33 C 285.45 197.02 287.9 199.3 290.25 201.57 C 295.13 206.29 300.84 211.46 302.29 212.47 C 305.59 214.78 309.47 212.96 318.69 204.79 C 320 203.63 321.88 201.99 322.88 201.13 C 323.87 200.27 327.19 197.37 330.25 194.69 C 333.31 192 337.02 188.77 338.5 187.5 C 339.98 186.23 342.96 183.62 345.13 181.69 C 347.29 179.76 349.88 177.48 350.87 176.62 C 354.79 173.23 366.75 162.76 369.94 159.93 C 371.79 158.28 374.83 155.61 376.69 154 C 380.1 151.04 390.66 141.69 396.18 136.74 C 397.84 135.26 401.07 132.43 403.38 130.44 C 412.76 122.36 414.11 120.91 413.28 119.88 C 413.1 119.66 412.85 119.58 412.12 119.49 C 411.04 119.37 350.45 119.38 342.88 119.5",
  bottom: "M 205.56 223.96 C 200.93 224.38 195.69 226.41 191.97 229.22 C 191.44 229.62 189.39 231.49 187.41 233.39 C 185.43 235.28 182.83 237.75 181.62 238.88 C 180.42 240 177.72 242.56 175.62 244.57 C 173.53 246.57 170.35 249.58 168.56 251.25 C 166.78 252.93 163.71 255.85 161.75 257.74 C 159.79 259.64 155.91 263.32 153.12 265.93 C 150.34 268.54 146.85 271.83 145.38 273.25 C 143.9 274.66 139.14 279.16 134.81 283.25 C 130.48 287.33 126.32 291.27 125.56 292 C 104.79 311.95 103.08 313.61 101.95 314.85 C 99.94 317.07 99.71 317.74 100.79 318.2 C 101.52 318.51 128.8 318.66 155.31 318.51 C 173.85 318.4 174.48 318.39 175.66 318.14 C 183.5 316.5 186.88 314.37 196.35 305.08 C 198.32 303.15 203.09 298.52 206.94 294.8 C 210.79 291.07 214.19 287.76 214.5 287.44 C 215.15 286.76 225.96 276.21 232.06 270.31 C 240.15 262.49 246.89 255.8 247.33 255.17 C 248.28 253.79 247.8 252.7 244.7 249.19 C 242.29 246.47 234.96 239.26 229.18 233.94 C 220.92 226.33 215.58 223.81 207.91 223.9 C 206.89 223.91 205.84 223.94 205.56 223.96",
} as const;
