import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const desde = searchParams.get('desde')
  const hasta = searchParams.get('hasta')
  const conSaldo = searchParams.get('conSaldo')

  const where: Record<string, unknown> = { consultorioId: session.user.consultorioId }
  if (desde && hasta) where.fecha = { gte: new Date(desde), lte: new Date(hasta) }
  if (conSaldo === 'true') where.saldo = { gt: 0 }

  const pagos = await prisma.pago.findMany({
    where,
    include: { paciente: true, expediente: true, abonos: true },
    orderBy: { fecha: 'desc' },
  })

  return NextResponse.json(pagos)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const body = await req.json()
  const monto_total = Number(body.monto_total)
  const monto_pagado = Number(body.monto_pagado) || 0

  if (!monto_total || monto_total <= 0) {
    return NextResponse.json({ error: 'El monto total debe ser mayor a 0' }, { status: 400 })
  }
  if (monto_pagado < 0 || monto_pagado > monto_total) {
    return NextResponse.json({ error: 'El anticipo no puede ser negativo ni mayor al total' }, { status: 400 })
  }

  const pago = await prisma.pago.create({
    data: {
      pacienteId: body.pacienteId,
      consultorioId: session.user.consultorioId,
      expedienteId: body.expedienteId || null,
      monto_total,
      monto_pagado,
      saldo: monto_total - monto_pagado,
      metodo_pago: body.metodo_pago || 'EFECTIVO',
    },
    include: { paciente: true },
  })
  return NextResponse.json(pago, { status: 201 })
}
