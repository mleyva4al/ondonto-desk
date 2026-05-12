import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  if (session.user.rol !== 'ADMIN') return NextResponse.json({ error: 'Sin permiso' }, { status: 403 })

  const cid = session.user.consultorioId

  const [
    consultorio,
    usuarios,
    pacientes,
    citas,
    expedientes,
    pagos,
    abonos,
    inventario,
    tratamientos,
    cotizaciones,
    listaEspera,
  ] = await Promise.all([
    prisma.consultorio.findUnique({ where: { id: cid } }),
    prisma.user.findMany({ where: { consultorioId: cid }, select: { id: true, nombre: true, email: true, rol: true, createdAt: true } }),
    prisma.paciente.findMany({ where: { consultorioId: cid } }),
    prisma.cita.findMany({ where: { consultorioId: cid } }),
    prisma.expedienteClinico.findMany({ where: { paciente: { consultorioId: cid } } }),
    prisma.pago.findMany({ where: { consultorioId: cid } }),
    prisma.abono.findMany({ where: { pago: { consultorioId: cid } } }),
    prisma.inventario.findMany({ where: { consultorioId: cid } }),
    prisma.tratamiento.findMany(),
    prisma.cotizacion.findMany({ where: { consultorioId: cid }, include: { items: true } }),
    prisma.listaEspera.findMany({ where: { consultorioId: cid } }),
  ])

  const backup = {
    version: '1.0',
    fecha: new Date().toISOString(),
    consultorio,
    usuarios,
    pacientes,
    citas,
    expedientes,
    pagos,
    abonos,
    inventario,
    tratamientos,
    cotizaciones,
    listaEspera,
  }

  return new NextResponse(JSON.stringify(backup, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="odontodesk-backup-${new Date().toISOString().split('T')[0]}.json"`,
    },
  })
}
