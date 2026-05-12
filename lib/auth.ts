import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { prisma } from './prisma'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Contraseña', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: { consultorio: true },
        })

        if (!user) return null

        const valid = await bcrypt.compare(credentials.password, user.password)
        if (!valid) return null

        return {
          id: user.id,
          name: user.nombre,
          email: user.email,
          rol: user.rol,
          consultorioId: user.consultorioId,
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user && 'rol' in user && 'consultorioId' in user) {
        token.id = user.id || ''
        token.rol = String(user.rol)
        token.consultorioId = String(user.consultorioId)
      }
      return token
    },
    session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        session.user.rol = token.rol as string
        session.user.consultorioId = token.consultorioId as string
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  session: { strategy: 'jwt' },
}
