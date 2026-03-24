/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  // GitHub Pages はリポジトリ名がサブパスになる（例: /toa-seika-app）
  // GitHub Actions で NEXT_PUBLIC_BASE_PATH を自動設定するので変更不要
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  assetPrefix: process.env.NEXT_PUBLIC_BASE_PATH || '',
  images: {
    unoptimized: true,
  },
}

export default nextConfig
