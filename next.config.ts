import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Lets Next.js spot a page that was loaded from an older deployment and
  // reload it, instead of failing when it calls code that no longer exists.
  // Vercel sets VERCEL_DEPLOYMENT_ID on every build; locally it stays unset.
  deploymentId: process.env.VERCEL_DEPLOYMENT_ID,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
