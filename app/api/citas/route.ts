import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const fecha = searchParams.get('fecha')
  const dentistaId = searchParams.get('dentistaId')
  const desde = searchParams.get('desde')
  const hasta = searchParams.get('hasta')

  const where: Record<string, unknown> = { consultorioId: session.user.consultorioId }

  if (session.user.rol === 'DENTIST') {
    where.dentistaId = session.user.id
  } else if (dentistaId) {
    where.dentistaId = dentistaId
  }

  if (fecha) {
    const d = new Date(fecha)
    const start = new Date(d); start.setHours(0, 0, 0, 0)
    const end = new Date(d); end.setHours(23, 59, 59, 999)
    where.fecha = { gte: start, lte: end }
  } else if (desde && hasta) {
    where.fecha = { gte: new Date(desde), lte: new Date(hasta) }
  }

  const citas = await prisma.cita.findMany({
    where,
    include: {
      paciente: true,
      dentista: { select: { id: true, nombre: true } },
    },
    orderBy: [{ fecha: 'asc' }, { hora_inicio: 'asc' }],
  })

  return NextResponse.json(citas)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const body = await req.json()
  const { pacienteId, dentistaId, fecha, hora_inicio, hora_fin, motivo, notas, estado, recurrencia } = body

  if (!pacienteId || !dentistaId || !fecha || !hora_inicio || !hora_fin) {
    return NextResponse.json({ error: 'Paciente, dentista, fecha y horas son requeridos' }, { status: 400 })
  }
  if (hora_inicio >= hora_fin) {
    return NextResponse.json({ error: 'Hora inicio debe ser antes de hora fin' }, { status: 400 })
  }

  const citaData = {
    pacienteId: String(pacienteId),
    dentistaId: String(dentistaId),
    consultorioId: session.user.consultorioId,
    hora_inicio: String(hora_inicio),
    hora_fin: String(hora_fin),
    motivo: motivo?.trim() || null,
    notas: notas?.trim() || null,
    estado: estado || 'PROGRAMADA',
  }

  const cita = await prisma.cita.create({
    data: { ...citaData, fecha: new Date(fecha) },
    include: { paciente: true, dentista: { select: { id: true, nombre: true } } },
  })

  // Crear citas recurrentes adicionales
  if (recurrencia?.tipo && recurrencia?.cantidad > 0 && recurrencia.cantidad <= 52) {
    const diasOffset = recurrencia.tipo === 'semanal' ? 7 : 14
    const extras = []
    for (let i = 1; i <= recurrencia.cantidad; i++) {
      const nuevaFecha = new Date(fecha)
      nuevaFecha.setDate(nuevaFecha.getDate() + diasOffset * i)
      extras.push(prisma.cita.create({
        data: { ...citaData, fecha: nuevaFecha },
      }))
    }
    await Promise.all(extras)
  }

  return NextResponse.json(cita, { status: 201 })
}
