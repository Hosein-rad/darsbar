import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'c329615.parspack.net', // or storage.googleapis.com, etc.
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
