import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const paciente = await prisma.paciente.findFirst({
    where: { id: params.id, consultorioId: session.user.consultorioId },
    include: {
      citas: { include: { dentista: true }, orderBy: { fecha: 'desc' } },
      expedientes: { include: { dentista: true, tratamiento: true }, orderBy: { fecha: 'desc' } },
      odontograma: true,
      pagos: { include: { abonos: true }, orderBy: { fecha: 'desc' } },
    },
  })

  if (!paciente) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(paciente)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  // Verificar pertenencia antes de actualizar
  const existing = await prisma.paciente.findFirst({
    where: { id: params.id, consultorioId: session.user.consultorioId },
  })
  if (!existing) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  const body = await req.json()
  // Solo permitir campos editables (evitar que se sobreescriban consultorioId, portal_password, etc.)
  const paciente = await prisma.paciente.update({
    where: { id: params.id },
    data: {
      nombre: body.nombre,
      apellido: body.apellido,
      telefono: body.telefono,
      email: body.email ?? null,
      direccion: body.direccion ?? null,
      alergias: body.alergias ?? null,
      notas: body.notas ?? null,
      fecha_nacimiento: body.fecha_nacimiento ? new Date(body.fecha_nacimiento) : null,
    },
  })
  return NextResponse.json(paciente)
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  // Verificar pertenencia antes de eliminar
  const existing = await prisma.paciente.findFirst({
    where: { id: params.id, consultorioId: session.user.consultorioId },
  })
  if (!existing) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  await prisma.paciente.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
