import type { NextConfig } from "next";
import { assertPublicSupabaseKey } from './app/shared/publicSupabaseConfig.mjs';

assertPublicSupabaseKey(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

const mapTileOrigin = (() => {
  const raw = process.env.NEXT_PUBLIC_MAP_TILE_ORIGIN?.trim();
  if (!raw) return 'https://map-tiles.stimemc.xyz';
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.origin : 'https://map-tiles.stimemc.xyz';
  } catch {
    return 'https://map-tiles.stimemc.xyz';
  }
})();

const mapTileOrigins = Array.from(new Set([mapTileOrigin, 'https://map-tiles.stimemc.xyz'])).join(' ');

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
