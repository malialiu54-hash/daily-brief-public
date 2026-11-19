/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Anthropic SDK uses Node.js-only APIs (streams, crypto, etc.)
    // that are incompatible with the Edge runtime where middleware runs.
    // Listing it here tells Next.js to load it as a normal Node module
    // instead of bundling it — which fixes the middleware compile error.
    serverComponentsExternalPackages: ["@anthropic-ai/sdk"],
  },
};

export default nextConfig;
