import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  // Verificar que el paciente pertenece al consultorio del usuario
  const paciente = await prisma.paciente.findFirst({
    where: { id: params.id, consultorioId: session.user.consultorioId },
  })
  if (!paciente) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  const body = await req.json()
  const odontograma = await prisma.odontograma.upsert({
    where: { pacienteId: params.id },
    update: { datos_json: body.datos_json },
    create: { pacienteId: params.id, datos_json: body.datos_json },
  })
  return NextResponse.json(odontograma)
}
