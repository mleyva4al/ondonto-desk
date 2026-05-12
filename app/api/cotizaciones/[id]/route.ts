import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const c = await prisma.cotizacion.findFirst({
    where: { id: params.id, consultorioId: session.user.consultorioId },
    include: {
      paciente: true,
      consultorio: true,
      items: { include: { tratamiento: true } },
    },
  })
  if (!c) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(c)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const existing = await prisma.cotizacion.findFirst({
    where: { id: params.id, consultorioId: session.user.consultorioId },
  })
  if (!existing) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  const body = await req.json()
  const c = await prisma.cotizacion.update({
    where: { id: params.id },
    data: { estatus: body.estatus, notas: body.notas },
    include: { paciente: true, items: true },
  })
  return NextResponse.json(c)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const existing = await prisma.cotizacion.findFirst({
    where: { id: params.id, consultorioId: session.user.consultorioId },
  })
  if (!existing) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  await prisma.cotizacion.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
