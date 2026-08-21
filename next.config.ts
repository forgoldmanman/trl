import type {
  NextConfig,
} from 'next'

const nextConfig: NextConfig = {
  reactCompiler: true,

  allowedDevOrigins: [
    '192.168.1.106',
    'trl.trl-research.com',
  ],
}

export default nextConfig
