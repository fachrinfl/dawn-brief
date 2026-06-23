import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Transpile the workspace shared package (it ships raw .ts).
  transpilePackages: ["@dawn-brief/shared"],
  images: {
    // Hotel asset URLs come from arbitrary remote hosts; allow any https host.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
