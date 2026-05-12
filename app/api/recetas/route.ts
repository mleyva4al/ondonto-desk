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

  const recetas = await prisma.receta.findMany({
    where: { pacienteId, consultorioId: session.user.consultorioId },
    include: { dentista: { select: { id: true, nombre: true } } },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(recetas)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  if (session.user.rol === 'RECEPTIONIST') {
    return NextResponse.json({ error: 'Sin permiso' }, { status: 403 })
  }

  const body = await req.json()
  const { pacienteId, dentistaId, diagnostico, medicamentos, notas } = body

  if (!pacienteId) return NextResponse.json({ error: 'pacienteId requerido' }, { status: 400 })
  if (!dentistaId) return NextResponse.json({ error: 'dentistaId requerido' }, { status: 400 })
  if (!Array.isArray(medicamentos) || medicamentos.length === 0) {
    return NextResponse.json({ error: 'Se requiere al menos un medicamento' }, { status: 400 })
  }
  for (const m of medicamentos) {
    if (!m.nombre?.trim()) {
      return NextResponse.json({ error: 'Todos los medicamentos requieren nombre' }, { status: 400 })
    }
  }

  const paciente = await prisma.paciente.findFirst({
    where: { id: pacienteId, consultorioId: session.user.consultorioId },
  })
  if (!paciente) return NextResponse.json({ error: 'Paciente no encontrado' }, { status: 404 })

  const medicamentosSanitizados = medicamentos.map((m: Record<string, unknown>) => ({
    nombre: String(m.nombre).trim(),
    dosis: String(m.dosis || '').trim(),
    frecuencia: String(m.frecuencia || '').trim(),
    duracion: String(m.duracion || '').trim(),
  }))

  const receta = await prisma.receta.create({
    data: {
      pacienteId,
      dentistaId,
      consultorioId: session.user.consultorioId,
      diagnostico: diagnostico?.trim() || null,
      medicamentos: medicamentosSanitizados,
      notas: notas?.trim() || null,
    },
    include: { dentista: { select: { id: true, nombre: true } } },
  })
  return NextResponse.json(receta, { status: 201 })
}
