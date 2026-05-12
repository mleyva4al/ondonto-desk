import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const existing = await prisma.consentimiento.findFirst({
    where: { id: params.id, consultorioId: session.user.consultorioId },
  })
  if (!existing) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  const body = await req.json()

  // Firmar consentimiento
  if (body.firmar) {
    if (existing.firmado) {
      return NextResponse.json({ error: 'Ya está firmado' }, { status: 409 })
    }
    const updated = await prisma.consentimiento.update({
      where: { id: params.id },
      data: { firmado: true, fecha_firma: new Date() },
    })
    return NextResponse.json(updated)
  }

  return NextResponse.json({ error: 'Acción no reconocida' }, { status: 400 })
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  if (session.user.rol !== 'ADMIN') {
    return NextResponse.json({ error: 'Sin permiso' }, { status: 403 })
  }

  const existing = await prisma.consentimiento.findFirst({
    where: { id: params.id, consultorioId: session.user.consultorioId },
  })
  if (!existing) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  await prisma.consentimiento.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
