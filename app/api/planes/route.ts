import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const pacienteId = searchParams.get('pacienteId')
  if (!pacienteId) return NextResponse.json({ error: 'pacienteId requerido' }, { status: 400 })

  const paciente = await prisma.paciente.findFirst({
    where: { id: pacienteId, consultorioId: session.user.consultorioId },
  })
  if (!paciente) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  const planes = await prisma.planTratamiento.findMany({
    where: { pacienteId, consultorioId: session.user.consultorioId },
    include: {
      fases: {
        include: { tratamiento: true },
        orderBy: { orden: 'asc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(planes)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const body = await req.json()
  const { pacienteId, nombre, notas, fases } = body

  if (!pacienteId || !nombre?.trim()) {
    return NextResponse.json({ error: 'pacienteId y nombre son requeridos' }, { status: 400 })
  }

  const paciente = await prisma.paciente.findFirst({
    where: { id: pacienteId, consultorioId: session.user.consultorioId },
  })
  if (!paciente) return NextResponse.json({ error: 'Paciente no encontrado' }, { status: 404 })

  const plan = await prisma.planTratamiento.create({
    data: {
      pacienteId,
      consultorioId: session.user.consultorioId,
      nombre: String(nombre).trim(),
      notas: notas || null,
      fases: fases?.length
        ? {
            create: fases.map((f: Record<string, unknown>, i: number) => ({
              descripcion: String(f.descripcion).trim(),
              orden: f.orden ?? i + 1,
              tratamientoId: f.tratamientoId || null,
              notas: f.notas || null,
            })),
          }
        : undefined,
    },
    include: {
      fases: { include: { tratamiento: true }, orderBy: { orden: 'asc' } },
    },
  })
  return NextResponse.json(plan, { status: 201 })
}
