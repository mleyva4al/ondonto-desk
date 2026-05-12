import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const cita = await prisma.cita.findFirst({
    where: { id: params.id, consultorioId: session.user.consultorioId },
    include: { paciente: true, dentista: true },
  })
  if (!cita) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(cita)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const existing = await prisma.cita.findFirst({
    where: { id: params.id, consultorioId: session.user.consultorioId },
  })
  if (!existing) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  const body = await req.json()
  // Solo permitir campos editables de una cita
  const cita = await prisma.cita.update({
    where: { id: params.id },
    data: {
      estado: body.estado,
      hora_inicio: body.hora_inicio,
      hora_fin: body.hora_fin,
      motivo: body.motivo,
      notas: body.notas,
      fecha: body.fecha ? new Date(body.fecha) : undefined,
    },
    include: { paciente: true, dentista: { select: { id: true, nombre: true } } },
  })
  return NextResponse.json(cita)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const existing = await prisma.cita.findFirst({
    where: { id: params.id, consultorioId: session.user.consultorioId },
  })
  if (!existing) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  await prisma.cita.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
