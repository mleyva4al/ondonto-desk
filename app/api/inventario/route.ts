import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const items = await prisma.inventario.findMany({
    where: { consultorioId: session.user.consultorioId },
    orderBy: { nombre: 'asc' },
  })
  return NextResponse.json(items)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  if (session.user.rol !== 'ADMIN') return NextResponse.json({ error: 'Sin permiso' }, { status: 403 })

  const body = await req.json()
  const item = await prisma.inventario.create({
    data: {
      nombre: body.nombre,
      cantidad: Number(body.cantidad),
      cantidad_minima: Number(body.cantidad_minima),
      unidad: body.unidad,
      consultorioId: session.user.consultorioId,
    },
  })
  return NextResponse.json(item, { status: 201 })
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  if (session.user.rol !== 'ADMIN') return NextResponse.json({ error: 'Sin permiso' }, { status: 403 })

  const body = await req.json()

  // Verificar que el item pertenece al consultorio
  const existing = await prisma.inventario.findFirst({
    where: { id: body.id, consultorioId: session.user.consultorioId },
  })
  if (!existing) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  const item = await prisma.inventario.update({
    where: { id: body.id },
    data: {
      nombre: body.nombre ?? existing.nombre,
      cantidad: body.cantidad !== undefined ? Number(body.cantidad) : existing.cantidad,
      cantidad_minima: body.cantidad_minima !== undefined ? Number(body.cantidad_minima) : existing.cantidad_minima,
      unidad: body.unidad ?? existing.unidad,
    },
  })
  return NextResponse.json(item)
}
