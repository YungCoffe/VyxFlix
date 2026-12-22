import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== 'production';

// Embed provider hosts allowed as iframe sources — keep in sync with
// EMBED_SOURCES in src/lib/sources.ts.
const embedFrameHosts = [
  'https://vidlink.pro',
  'https://*.vidlink.pro',
  'https://vidking.net',
  'https://*.vidking.net',
  'https://vidsrc.net',
  'https://*.vidsrc.net',
  'https://vidsrc.xyz',
  'https://*.vidsrc.xyz',
  'https://vidsrc.icu',
  'https://*.vidsrc.icu',
  'https://smashystream.com',
  'https://*.smashystream.com',
  'https://embed.su',
  'https://*.embed.su',
  'https://multiembed.mov',
  'https://*.multiembed.mov',
  'https://2embed.cc',
  'https://*.2embed.cc',
  // Fixed MStream player origins; keep in sync with the MStream entries in
  // src/lib/sources.ts. Exact hosts only (no user-supplied wildcards).
  'https://api.cinezo.net',
  'https://vidzen.fun',
  'https://player.vidzee.wtf',
  'https://zoryva.me',
  'https://player.cinezo.live',
  'https://web.nxsha.app',
  'https://vidnest.fun',
  'https://www.vidy.st',
  'https://vixsrc.to',
  'https://vidcore.io',
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Allow the sandbox preview host to load Next.js dev resources in-browser.
  allowedDevOrigins: ['127.0.0.1', 'localhost', '3107-i8lfkhhndl52exr3ulycd-85a6fc15.us7.manus.computer'],
  compress: true,
  reactStrictMode: false,
  turbopack: {
    root: process.cwd(),
  },
  // Allow remote images from TMDB CDN
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'image.tmdb.org' },
      { protocol: 'https', hostname: 'api.tmdb.org' },
    ],
    // We use unoptimized <Image> tags for TMDB posters, but allow these hosts
    // for any future optimized usage.
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // Security headers
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self), interest-cohort=()' },
          // HSTS (1 year, include subdomains, preload-ready)
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
        ],
      },
      {
        // Embed iframes need to load from external domains — but we restrict
        // frame-ancestors so nobody can iframe US. Playback is an overlay
        // mounted in the AppShell, so the CSP must cover every page.
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "img-src 'self' data: https: blob:",
              "media-src 'self' https: blob:",
              // Allow frames only from the known streaming embed providers
              `frame-src 'self' blob: https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com ${embedFrameHosts.join(' ')}`,
              "connect-src 'self' https: wss:",
              "font-src 'self' data: https://fonts.gstatic.com",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join('; '),
          },
        ],
      },
    ]
  },
};

export default nextConfig;
