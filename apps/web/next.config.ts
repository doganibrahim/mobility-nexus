import type { NextConfig } from "next";
import path from "path";

function extractOrigin(urlStr?: string): string {
  if (!urlStr) return "";
  try {
    const u = new URL(urlStr.startsWith("http") ? urlStr : `https://${urlStr}`);
    return u.origin;
  } catch {
    return "";
  }
}

const apiOrigin = extractOrigin(process.env.NEXT_PUBLIC_API_URL);
const r2Origin = extractOrigin(process.env.CLOUDFLARE_R2_PUBLIC_DOMAIN);
const devLocalConnect =
  process.env.NODE_ENV !== "production" ? "http://localhost:3001 http://127.0.0.1:3001" : "";

const connectSources = [
  "'self'",
  apiOrigin,
  "https://*.up.railway.app",
  devLocalConnect,
  "https://*.clerk.accounts.dev",
  "https://clerk.erasmusmobility.com",
  "https://*.clerk.com",
  "https://api.clerk.com",
  "https://clerk-telemetry.com",
  "wss://*.clerk.accounts.dev",
]
  .filter(Boolean)
  .join(" ");

const imgSources = [
  "'self'",
  "data:",
  "blob:",
  apiOrigin,
  r2Origin,
  "https://*.r2.dev",
  "https://*.up.railway.app",
  "https://images.unsplash.com",
  "https://img.clerk.com",
  "https://*.clerk.com",
  "https://flagcdn.com",
]
  .filter(Boolean)
  .join(" ");

const nextConfig: NextConfig = {
  transpilePackages: ["@mobility-nexus/types"],
  serverExternalPackages: ["pg"],
  turbopack: {
    root: path.resolve(process.cwd(), "../../"),
  },
  poweredByHeader: false,
  async headers() {
    return [
      {
        // Global security headers applied to all responses
        source: "/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.clerk.accounts.dev https://clerk.erasmusmobility.com https://*.clerk.com https://challenges.cloudflare.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              `img-src ${imgSources}`,
              "font-src 'self' data: https://fonts.gstatic.com",
              `connect-src ${connectSources}`,
              "frame-src 'self' https://challenges.cloudflare.com https://*.clerk.accounts.dev https://clerk.erasmusmobility.com https://meet.google.com https://calendar.google.com https://calendar.app.google",
              "media-src 'self' data: blob:",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self' https://*.clerk.accounts.dev https://clerk.erasmusmobility.com https://*.clerk.com",
              "frame-ancestors 'self'",
              "upgrade-insecure-requests",
            ].join("; "),
          },
        ],
      },
      {
        // Prevent CDN/proxy caching on user-specific and dynamic data routes
        source: "/(api|admin|profile|school)/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "private, no-cache, no-store, max-age=0, must-revalidate",
          },
          {
            key: "Pragma",
            value: "no-cache",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
