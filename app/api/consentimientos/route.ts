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

  const consentimientos = await prisma.consentimiento.findMany({
    where: { pacienteId, consultorioId: session.user.consultorioId },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(consentimientos)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const body = await req.json()
  const { pacienteId, tipo, texto } = body

  if (!pacienteId) return NextResponse.json({ error: 'pacienteId requerido' }, { status: 400 })
  if (!tipo?.trim()) return NextResponse.json({ error: 'Tipo requerido' }, { status: 400 })
  if (!texto?.trim()) return NextResponse.json({ error: 'Texto requerido' }, { status: 400 })

  const paciente = await prisma.paciente.findFirst({
    where: { id: pacienteId, consultorioId: session.user.consultorioId },
  })
  if (!paciente) return NextResponse.json({ error: 'Paciente no encontrado' }, { status: 404 })

  const consentimiento = await prisma.consentimiento.create({
    data: {
      pacienteId,
      consultorioId: session.user.consultorioId,
      tipo: String(tipo).trim(),
      texto: String(texto).trim(),
    },
  })
  return NextResponse.json(consentimiento, { status: 201 })
}
