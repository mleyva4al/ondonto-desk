import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const rolParam = searchParams.get('rol')

  // ADMIN ve todos; DENTIST y RECEPTIONIST solo pueden ver la lista de dentistas
  if (session.user.rol !== 'ADMIN' && rolParam !== 'DENTIST') {
    return NextResponse.json({ error: 'Sin permiso' }, { status: 403 })
  }

  const where: Record<string, unknown> = { consultorioId: session.user.consultorioId }
  if (rolParam) where.rol = rolParam

  const usuarios = await prisma.user.findMany({
    where,
    select: { id: true, nombre: true, email: true, rol: true, createdAt: true },
    orderBy: { nombre: 'asc' },
  })
  return NextResponse.json(usuarios)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  if (session.user.rol !== 'ADMIN') return NextResponse.json({ error: 'Sin permiso' }, { status: 403 })

  const body = await req.json()

  if (!body.nombre || !body.email || !body.password) {
    return NextResponse.json({ error: 'Nombre, email y contraseña son requeridos' }, { status: 400 })
  }

  try {
    const hashed = await bcrypt.hash(body.password, 10)
    const user = await prisma.user.create({
      data: {
        nombre: body.nombre,
        email: body.email,
        password: hashed,
        rol: body.rol || 'RECEPTIONIST',
        consultorioId: session.user.consultorioId,
      },
      select: { id: true, nombre: true, email: true, rol: true },
    })
    return NextResponse.json(user, { status: 201 })
  } catch (e: unknown) {
    const error = e as { code?: string }
    if (error?.code === 'P2002') {
      return NextResponse.json({ error: 'Ya existe un usuario con ese correo' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Error al crear usuario' }, { status: 500 })
  }
}
