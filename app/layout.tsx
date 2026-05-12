import type { Metadata } from 'next'
import SessionWrapper from '@/components/SessionWrapper'

export const metadata: Metadata = {
  title: 'OdontoDesk',
  description: 'Gestión de consultorios dentales',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <SessionWrapper>{children}</SessionWrapper>
      </body>
    </html>
  )
}
