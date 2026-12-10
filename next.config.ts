import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  experimental: {
    // رفع ملفات المحاضرات (حتى 25MB)
    proxyClientMaxBodySize: "30mb",
  },
};

export default nextConfig;
