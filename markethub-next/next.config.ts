import type { NextConfig } from "next";

const nextConfig: NextConfig = {
 output: "standalone",
 images: {
    domains: ['i.ibb.co', 'api.imgbb.com'],
  },
};

export default nextConfig;
