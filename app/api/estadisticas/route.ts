import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const cid = session.user.consultorioId
  const ahora = new Date()
  const hace12Meses = new Date(ahora)
  hace12Meses.setMonth(ahora.getMonth() - 11)
  hace12Meses.setDate(1)
  hace12Meses.setHours(0, 0, 0, 0)

  // Pagos de los últimos 12 meses
  const pagos = await prisma.pago.findMany({
    where: { consultorioId: cid, fecha: { gte: hace12Meses } },
    select: { fecha: true, monto_pagado: true, monto_total: true, saldo: true },
  })

  // Citas de los últimos 12 meses
  const citas = await prisma.cita.findMany({
    where: { consultorioId: cid, fecha: { gte: hace12Meses } },
    select: { fecha: true, estado: true },
  })

  // Pacientes nuevos por mes
  const pacientesNuevos = await prisma.paciente.findMany({
    where: { consultorioId: cid, createdAt: { gte: hace12Meses } },
    select: { createdAt: true },
  })

  // Agrupar por mes
  function porMes<T extends { fecha?: Date; createdAt?: Date }>(
    items: T[],
    campoFecha: 'fecha' | 'createdAt',
    valor: (item: T) => number
  ) {
    const meses: Record<string, number> = {}
    items.forEach(item => {
      const d = item[campoFecha] as Date
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      meses[key] = (meses[key] || 0) + valor(item)
    })
    return meses
  }

  const ingresosPorMes = porMes(pagos, 'fecha', p => p.monto_pagado)
  const citasPorMes = porMes(citas, 'fecha', () => 1)
  const pacientesPorMes = porMes(pacientesNuevos, 'createdAt', () => 1)

  // Citas por estado total
  const citasPorEstado = citas.reduce<Record<string, number>>((acc, c) => {
    acc[c.estado] = (acc[c.estado] || 0) + 1
    return acc
  }, {})

  // Totales generales
  const [totalPacientes, totalCitas, totalIngresos, saldoPendiente, totalExpedientes] = await Promise.all([
    prisma.paciente.count({ where: { consultorioId: cid } }),
    prisma.cita.count({ where: { consultorioId: cid } }),
    prisma.pago.aggregate({ where: { consultorioId: cid }, _sum: { monto_pagado: true } }),
    prisma.pago.aggregate({ where: { consultorioId: cid, saldo: { gt: 0 } }, _sum: { saldo: true } }),
    prisma.expedienteClinico.count({ where: { paciente: { consultorioId: cid } } }),
  ])

  // Dentistas con más citas
  const dentistasStats = await prisma.cita.groupBy({
    by: ['dentistaId'],
    where: { consultorioId: cid },
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
  })

  const dentistasConNombre = await Promise.all(
    dentistasStats.map(async d => {
      const user = await prisma.user.findUnique({ where: { id: d.dentistaId }, select: { nombre: true } })
      return { nombre: user?.nombre || d.dentistaId, citas: d._count.id }
    })
  )

  return NextResponse.json({
    totales: {
      pacientes: totalPacientes,
      citas: totalCitas,
      ingresos: totalIngresos._sum.monto_pagado || 0,
      saldoPendiente: saldoPendiente._sum.saldo || 0,
      expedientes: totalExpedientes,
    },
    ingresosPorMes,
    citasPorMes,
    pacientesPorMes,
    citasPorEstado,
    dentistasStats: dentistasConNombre,
  })
}
