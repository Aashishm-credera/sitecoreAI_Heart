import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
/* csp code commit 

// Next.js injects inline bootstrap scripts, and Sitecore field markup uses inline styles.
// nonce-based CSP is not used: cached pages cannot carry a per-request nonce.
const scriptSources = [
    "'self'",
    "'unsafe-inline'",
    'https://*.sitecorecloud.io',
    'https://feaas.blob.core.windows.net',
];

if (process.env.NODE_ENV !== 'production') {
    // webpack dev uses eval(). Production responses do not allow it.
    scriptSources.push("'unsafe-eval'");
}

// Public pages only. /api/editing keeps the Content SDK frame-ancestors policy as its only CSP,
// so Page Builder (pages.sitecorecloud.io) can still frame the canvas.
const contentSecurityPolicy = [
    "default-src 'self'",
    `script-src ${scriptSources.join(' ')}`,
    "style-src 'self' 'unsafe-inline' https://*.sitecorecloud.io https://feaas.blob.core.windows.net",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    "connect-src 'self' https://*.sitecorecloud.io https://feaas.blob.core.windows.net",
    "frame-src 'self' https://*.sitecorecloud.io https://feaas.blob.core.windows.net",
    "media-src 'self' blob: https://*.sitecorecloud.io",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
].join('; ');*/

const nextConfig: NextConfig = {
  // Separate build output for the local container (NEXTJS_DIST_DIR in docker-compose.override.yml)
  // so it does not collide with a host `npm run dev` sharing the same mounted folder.
  distDir: process.env.NEXTJS_DIST_DIR || '.next',

  // Enable Cache Components (`use cache`, `cacheTag`) in Next.js App Router.
  cacheComponents: true,

  experimental: {
    // The root layout lives under [site]/[locale] (for <html lang>), so unmatched URLs
    // are rendered by src/app/global-not-found.tsx.
    globalNotFound: true,
  },

  // HSTS: 2 years, include subdomains, preload omitted.
  // X-Content-Type-Options: stop browsers from MIME-sniffing a response into a script or HTML.
  // Referrer-Policy matches the current browser default, so analytics and Sitecore events keep
  // the same referrer they already receive. Permissions-Policy turns off powerful features this
  // app and Page Builder do not use; clipboard, fullscreen, and autoplay stay available.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000;includeSubDomains',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=()',
          },
        ],
      },
      {
        // Public responses only. Pages loads /api/editing in a cross-origin iframe, and the
        // Content SDK sets frame-ancestors there. A second CSP on that response would block
        // the canvas. Preview and draft requests carry these cookies and omit both headers.
        source: '/((?!api/editing).*)',
        missing: [
          { type: 'cookie', key: 'sc_preview' },
          { type: 'cookie', key: '__prerender_bypass' },
        ],
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          /* csp code commit
                    {
                        key: 'Content-Security-Policy',
                        value: contentSecurityPolicy,
                    }, */
        ],
      },
    ];
  },

  // use this configuration to ensure that only images from the whitelisted domains
  // can be served from the Next.js Image Optimization API
  // see https://nextjs.org/docs/app/api-reference/components/image#remotepatterns
  images: {
    // Local containers serve media from the CM host (xmcloudcm.localhost), which the dev server
    // cannot fetch for optimization, so the browser loads the original image instead.
    unoptimized: process.env.NODE_ENV === 'development',
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'edge*.**',
        port: '',
      },
      {
        protocol: 'https',
        hostname: 'xmc-*.**',
        port: '',
      },
    ],
  },

  // use this configuration to serve the sitemap.xml, robots.txt and llms.txt files from the API route handlers
  rewrites: async () => {
    return [
      {
        source: '/sitemap:id([\\w-]{0,}).xml',
        destination: '/api/sitemap',
        locale: false,
      },
      {
        source: '/robots.txt',
        destination: '/api/robots',
        locale: false,
      },
      {
        source: '/llms.txt',
        destination: '/api/llms-txt',
        locale: false,
      },
    ];
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
