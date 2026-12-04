import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
    // The e2e server builds into its own folder so it never clashes with `npm run dev`.
    distDir: process.env.NEXT_DIST_DIR || '.next',
}

export default nextConfig
