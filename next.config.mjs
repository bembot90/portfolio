/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.bsky.app',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/project/:slug',
        destination: '/work/:slug',
        permanent: true,
      },
    ]
  },
}

export default nextConfig
