import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import * as XLSX from 'xlsx'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const tipo = searchParams.get('tipo') || 'pacientes'
  const cid = session.user.consultorioId

  let datos: Record<string, unknown>[] = []
  let nombreHoja = tipo

  if (tipo === 'pacientes') {
    const rows = await prisma.paciente.findMany({
      where: { consultorioId: cid },
      orderBy: { apellido: 'asc' },
    })
    datos = rows.map(p => ({
      Nombre: p.nombre,
      Apellido: p.apellido,
      Teléfono: p.telefono,
      Email: p.email || '',
      'Fecha nacimiento': p.fecha_nacimiento ? new Date(p.fecha_nacimiento).toLocaleDateString('es-MX') : '',
      Dirección: p.direccion || '',
      Alergias: p.alergias || '',
      Registro: new Date(p.createdAt).toLocaleDateString('es-MX'),
    }))
    nombreHoja = 'Pacientes'
  } else if (tipo === 'citas') {
    const rows = await prisma.cita.findMany({
      where: { consultorioId: cid },
      include: { paciente: true, dentista: { select: { nombre: true } } },
      orderBy: { fecha: 'desc' },
    })
    datos = rows.map(c => ({
      Fecha: new Date(c.fecha).toLocaleDateString('es-MX'),
      'Hora inicio': c.hora_inicio,
      'Hora fin': c.hora_fin,
      Paciente: `${c.paciente.nombre} ${c.paciente.apellido}`,
      Dentista: c.dentista.nombre,
      Estado: c.estado,
      Motivo: c.motivo || '',
    }))
    nombreHoja = 'Citas'
  } else if (tipo === 'pagos') {
    const rows = await prisma.pago.findMany({
      where: { consultorioId: cid },
      include: { paciente: true },
      orderBy: { fecha: 'desc' },
    })
    datos = rows.map(p => ({
      Fecha: new Date(p.fecha).toLocaleDateString('es-MX'),
      Paciente: `${p.paciente.nombre} ${p.paciente.apellido}`,
      Total: p.monto_total,
      Pagado: p.monto_pagado,
      Saldo: p.saldo,
      Método: p.metodo_pago,
    }))
    nombreHoja = 'Pagos'
  } else if (tipo === 'inventario') {
    const rows = await prisma.inventario.findMany({
      where: { consultorioId: cid },
      orderBy: { nombre: 'asc' },
    })
    datos = rows.map(i => ({
      Artículo: i.nombre,
      Cantidad: i.cantidad,
      'Cantidad mínima': i.cantidad_minima,
      Unidad: i.unidad,
      Estado: i.cantidad <= i.cantidad_minima ? 'STOCK BAJO' : 'OK',
    }))
    nombreHoja = 'Inventario'
  }

  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(datos)
  XLSX.utils.book_append_sheet(wb, ws, nombreHoja)
  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="odontodesk-${tipo}-${new Date().toISOString().split('T')[0]}.xlsx"`,
    },
  })
}
