import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const body = await req.json()
  const monto = Number(body.monto)

  if (!monto || monto <= 0) {
    return NextResponse.json({ error: 'El monto debe ser mayor a 0' }, { status: 400 })
  }

  // Verificar pertenencia al consultorio
  const pago = await prisma.pago.findFirst({
    where: { id: params.id, consultorioId: session.user.consultorioId },
  })
  if (!pago) return NextResponse.json({ error: 'Pago no encontrado' }, { status: 404 })

  if (monto > pago.saldo) {
    return NextResponse.json(
      { error: `El monto ($${monto}) supera el saldo pendiente ($${pago.saldo})` },
      { status: 400 }
    )
  }

  const nuevoMontoPagado = pago.monto_pagado + monto
  const nuevoSaldo = pago.monto_total - nuevoMontoPagado

  const [abono] = await prisma.$transaction([
    prisma.abono.create({
      data: {
        pagoId: params.id,
        monto,
        metodo: body.metodo || 'EFECTIVO',
        notas: body.notas || null,
      },
    }),
    prisma.pago.update({
      where: { id: params.id },
      data: { monto_pagado: nuevoMontoPagado, saldo: nuevoSaldo },
    }),
  ])

  return NextResponse.json(abono, { status: 201 })
}
