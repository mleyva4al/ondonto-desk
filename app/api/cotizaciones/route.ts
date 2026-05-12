import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const pacienteId = searchParams.get('pacienteId')

  const where: Record<string, unknown> = { consultorioId: session.user.consultorioId }
  if (pacienteId) where.pacienteId = pacienteId

  const cotizaciones = await prisma.cotizacion.findMany({
    where,
    include: { paciente: true, items: { include: { tratamiento: true } } },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(cotizaciones)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const body = await req.json()
  const { items, pacienteId, validez_dias, notas } = body

  if (!pacienteId) {
    return NextResponse.json({ error: 'Paciente requerido' }, { status: 400 })
  }
  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: 'Se requiere al menos un concepto' }, { status: 400 })
  }

  // Validar items
  for (const item of items) {
    if (!item.descripcion?.trim()) {
      return NextResponse.json({ error: 'Todos los conceptos requieren descripción' }, { status: 400 })
    }
    const cantidad = Number(item.cantidad)
    const precio = Number(item.precio_unitario)
    if (cantidad <= 0 || precio < 0) {
      return NextResponse.json({ error: 'Cantidad debe ser > 0 y precio >= 0' }, { status: 400 })
    }
  }

  // Recalcular subtotales en el servidor (no confiar en el cliente)
  const itemsSanitizados = items.map((i: Record<string, unknown>) => ({
    descripcion: String(i.descripcion).trim(),
    cantidad: Number(i.cantidad),
    precio_unitario: Number(i.precio_unitario),
    subtotal: Number(i.cantidad) * Number(i.precio_unitario),
    tratamientoId: i.tratamientoId || null,
  }))

  const total = itemsSanitizados.reduce((acc, i) => acc + i.subtotal, 0)

  const cotizacion = await prisma.cotizacion.create({
    data: {
      pacienteId,
      consultorioId: session.user.consultorioId,
      validez_dias: Number(validez_dias) || 30,
      notas: notas || null,
      total,
      items: { create: itemsSanitizados },
    },
    include: { paciente: true, items: true },
  })
  return NextResponse.json(cotizacion, { status: 201 })
}
