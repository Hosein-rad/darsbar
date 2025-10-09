import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'files.darsbar.ir',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
