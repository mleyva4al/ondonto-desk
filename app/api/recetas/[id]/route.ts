import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const receta = await prisma.receta.findFirst({
    where: { id: params.id, consultorioId: session.user.consultorioId },
    include: {
      paciente: true,
      dentista: { select: { id: true, nombre: true } },
    },
  })
  if (!receta) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(receta)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  if (session.user.rol === 'RECEPTIONIST') {
    return NextResponse.json({ error: 'Sin permiso' }, { status: 403 })
  }

  const existing = await prisma.receta.findFirst({
    where: { id: params.id, consultorioId: session.user.consultorioId },
  })
  if (!existing) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  await prisma.receta.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
