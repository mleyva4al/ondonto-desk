import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { SignJWT } from 'jose'

const SECRET = new TextEncoder().encode(process.env.NEXTAUTH_SECRET || 'portal-secret')

export async function POST(req: NextRequest) {
  const { email, password } = await req.json()

  const paciente = await prisma.paciente.findFirst({
    where: { email, portal_activo: true },
    include: { consultorio: true },
  })

  if (!paciente || !paciente.portal_password) {
    return NextResponse.json({ error: 'Credenciales incorrectas' }, { status: 401 })
  }

  const valid = await bcrypt.compare(password, paciente.portal_password)
  if (!valid) return NextResponse.json({ error: 'Credenciales incorrectas' }, { status: 401 })

  const token = await new SignJWT({
    sub: paciente.id,
    nombre: `${paciente.nombre} ${paciente.apellido}`,
    consultorioId: paciente.consultorioId,
    tipo: 'paciente',
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .sign(SECRET)

  const response = NextResponse.json({ ok: true })
  response.cookies.set('portal_token', token, {
    httpOnly: true,
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  })
  return response
}
