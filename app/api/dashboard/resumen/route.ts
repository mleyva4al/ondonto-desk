import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const hoy = new Date()
  const inicioHoy = new Date(hoy); inicioHoy.setHours(0, 0, 0, 0)
  const finHoy = new Date(hoy); finHoy.setHours(23, 59, 59, 999)

  const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1)
  const finMes = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0, 23, 59, 59)

  const whereBase: Record<string, unknown> = { consultorioId: session.user.consultorioId }
  const whereDentista: Record<string, unknown> = session.user.rol === 'DENTIST'
    ? { ...whereBase, dentistaId: session.user.id }
    : whereBase

  const [
    citasHoy,
    citasPendientesHoy,
    pacientesNuevosHoy,
    ingresosHoy,
    ingresosMes,
    inventarioBajo,
    citasProximas,
  ] = await Promise.all([
    prisma.cita.count({ where: { ...whereDentista, fecha: { gte: inicioHoy, lte: finHoy } } }),
    prisma.cita.count({ where: { ...whereDentista, fecha: { gte: inicioHoy, lte: finHoy }, estado: { in: ['PROGRAMADA', 'CONFIRMADA'] } } }),
    prisma.paciente.count({ where: { consultorioId: session.user.consultorioId, createdAt: { gte: inicioHoy } } }),
    prisma.pago.aggregate({ where: { consultorioId: session.user.consultorioId, fecha: { gte: inicioHoy, lte: finHoy } }, _sum: { monto_pagado: true } }),
    prisma.pago.aggregate({ where: { consultorioId: session.user.consultorioId, fecha: { gte: inicioMes, lte: finMes } }, _sum: { monto_pagado: true } }),
    prisma.inventario.findMany({ where: { consultorioId: session.user.consultorioId }, orderBy: { nombre: 'asc' } }).then(items => items.filter(i => i.cantidad <= i.cantidad_minima)),
    prisma.cita.findMany({
      where: { ...whereDentista, fecha: { gte: inicioHoy }, estado: { in: ['PROGRAMADA', 'CONFIRMADA'] } },
      include: { paciente: true, dentista: { select: { nombre: true } } },
      orderBy: [{ fecha: 'asc' }, { hora_inicio: 'asc' }],
      take: 5,
    }),
  ])

  return NextResponse.json({
    citasHoy,
    citasPendientesHoy,
    pacientesNuevosHoy,
    ingresosHoy: ingresosHoy._sum.monto_pagado || 0,
    ingresosMes: ingresosMes._sum.monto_pagado || 0,
    inventarioBajo,
    citasProximas,
  })
}
