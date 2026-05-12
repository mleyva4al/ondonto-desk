import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const existing = await prisma.planTratamiento.findFirst({
    where: { id: params.id, consultorioId: session.user.consultorioId },
  })
  if (!existing) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  const body = await req.json()

  // Agregar una nueva fase
  if (body.addFase) {
    const { descripcion, tratamientoId, notas } = body.addFase
    if (!descripcion?.trim()) return NextResponse.json({ error: 'Descripción requerida' }, { status: 400 })
    const count = await prisma.fasePlan.count({ where: { planId: params.id } })
    const fase = await prisma.fasePlan.create({
      data: {
        planId: params.id,
        descripcion: String(descripcion).trim(),
        orden: count + 1,
        tratamientoId: tratamientoId || null,
        notas: notas || null,
      },
      include: { tratamiento: true },
    })
    return NextResponse.json(fase, { status: 201 })
  }

  // Actualizar estado de una fase
  if (body.updateFase) {
    const { id: faseId, estado } = body.updateFase
    const estadosValidos = ['PENDIENTE', 'EN_CURSO', 'TERMINADO']
    if (!estadosValidos.includes(estado)) {
      return NextResponse.json({ error: 'Estado inválido' }, { status: 400 })
    }
    const fase = await prisma.fasePlan.findFirst({ where: { id: faseId, planId: params.id } })
    if (!fase) return NextResponse.json({ error: 'Fase no encontrada' }, { status: 404 })
    const updated = await prisma.fasePlan.update({
      where: { id: faseId },
      data: { estado },
      include: { tratamiento: true },
    })
    return NextResponse.json(updated)
  }

  // Eliminar una fase
  if (body.deleteFase) {
    const { id: faseId } = body.deleteFase
    const fase = await prisma.fasePlan.findFirst({ where: { id: faseId, planId: params.id } })
    if (!fase) return NextResponse.json({ error: 'Fase no encontrada' }, { status: 404 })
    await prisma.fasePlan.delete({ where: { id: faseId } })
    return NextResponse.json({ ok: true })
  }

  // Actualizar metadatos del plan
  const plan = await prisma.planTratamiento.update({
    where: { id: params.id },
    data: {
      nombre: body.nombre ? String(body.nombre).trim() : existing.nombre,
      notas: body.notas !== undefined ? (body.notas || null) : existing.notas,
    },
    include: {
      fases: { include: { tratamiento: true }, orderBy: { orden: 'asc' } },
    },
  })
  return NextResponse.json(plan)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const existing = await prisma.planTratamiento.findFirst({
    where: { id: params.id, consultorioId: session.user.consultorioId },
  })
  if (!existing) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  await prisma.planTratamiento.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
