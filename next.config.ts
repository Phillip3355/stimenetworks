import type { NextConfig } from "next";
import { assertPublicSupabaseKey } from './app/shared/publicSupabaseConfig.mjs';

assertPublicSupabaseKey(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

const DEFAULT_FUNNEL_ORIGIN = 'https://phillip-hp-probook-440-g8-notebook-pc.taileb70e7.ts.net:8443';

const mapTileOrigin = (() => {
  const raw = process.env.NEXT_PUBLIC_MAP_TILE_ORIGIN?.trim();
  if (!raw) return DEFAULT_FUNNEL_ORIGIN;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.origin : DEFAULT_FUNNEL_ORIGIN;
  } catch {
    return DEFAULT_FUNNEL_ORIGIN;
  }
})();

const mapTileOrigins = Array.from(
  new Set([mapTileOrigin, DEFAULT_FUNNEL_ORIGIN, 'https://map-tiles.stimemc.xyz']),
).join(' ');

const cspHeader = [
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  `img-src 'self' data: blob: ${mapTileOrigins} https://mc-heads.net`,
  `connect-src 'self' https://*.supabase.co wss://*.supabase.co ${mapTileOrigins} https://vitals.vercel-insights.com https://va.vercel-scripts.com`,
].join('; ');

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'Content-Security-Policy', value: cspHeader },
      ],
    }];
  },
};

export default nextConfig;
