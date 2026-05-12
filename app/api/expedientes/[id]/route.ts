import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const exp = await prisma.expedienteClinico.findFirst({
    where: { id: params.id, paciente: { consultorioId: session.user.consultorioId } },
    include: {
      paciente: true,
      dentista: { select: { id: true, nombre: true } },
      tratamiento: true,
      pagos: { include: { abonos: true } },
    },
  })
  if (!exp) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(exp)
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  // Verificar pertenencia antes de actualizar
  const existing = await prisma.expedienteClinico.findFirst({
    where: { id: params.id, paciente: { consultorioId: session.user.consultorioId } },
  })
  if (!existing) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  const body = await req.json()
  const exp = await prisma.expedienteClinico.update({
    where: { id: params.id },
    data: body,
    include: { paciente: true, tratamiento: true },
  })
  return NextResponse.json(exp)
}
