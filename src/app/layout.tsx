import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '東亜青果 請求照合システム',
  description: 'みしまやEDI照合・請求書生成ツール',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="bg-gray-100 min-h-screen">{children}</body>
    </html>
  )
}
