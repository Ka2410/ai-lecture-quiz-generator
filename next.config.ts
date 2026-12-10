import type { NextConfig } from "next";

// نسخة ثابتة (static export) لـ GitHub Pages. BASE_PATH بيتضبط في الـ workflow (/اسم-الـrepo)
const nextConfig: NextConfig = {
  output: "export",
  basePath: process.env.BASE_PATH || "",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
