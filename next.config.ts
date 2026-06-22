import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Allow large ROM files to be processed client-side (no server upload)
  // Experimental WASM support for future emulator core loading
  experimental: {
    // Enable proper handling of .wasm imports when emulator cores are added
  },

  // Headers for SharedArrayBuffer (needed for some emulator cores)
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Cross-Origin-Opener-Policy',   value: 'same-origin' },
          { key: 'Cross-Origin-Embedder-Policy',  value: 'require-corp' },
        ],
      },
    ];
  },
};

export default nextConfig;
