import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  if (session.user.rol !== 'ADMIN' && session.user.rol !== 'RECEPTIONIST') {
    return NextResponse.json({ error: 'Sin permiso' }, { status: 403 })
  }

  const { pacienteId, password } = await req.json()
  if (!pacienteId || !password) {
    return NextResponse.json({ error: 'Faltan datos' }, { status: 400 })
  }

  const hashed = await bcrypt.hash(password, 10)
  const paciente = await prisma.paciente.update({
    where: { id: pacienteId },
    data: { portal_activo: true, portal_password: hashed },
    select: { id: true, nombre: true, apellido: true, email: true, portal_activo: true },
  })

  return NextResponse.json(paciente)
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  if (session.user.rol !== 'ADMIN') return NextResponse.json({ error: 'Sin permiso' }, { status: 403 })

  const { pacienteId } = await req.json()
  await prisma.paciente.update({
    where: { id: pacienteId },
    data: { portal_activo: false, portal_password: null },
  })
  return NextResponse.json({ ok: true })
}
