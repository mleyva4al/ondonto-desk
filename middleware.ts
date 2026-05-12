export { default } from 'next-auth/middleware'

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/pacientes/:path*',
    '/agenda/:path*',
    '/expedientes/:path*',
    '/pagos/:path*',
    '/configuracion/:path*',
    '/estadisticas/:path*',
    '/cotizaciones/:path*',
    '/lista-espera/:path*',
  ],
}
