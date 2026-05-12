import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q') || ''
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '20')
  const skip = (page - 1) * limit

  const where = {
    consultorioId: session.user.consultorioId,
    OR: q
      ? [
          { nombre: { contains: q, mode: 'insensitive' as const } },
          { apellido: { contains: q, mode: 'insensitive' as const } },
          { telefono: { contains: q } },
        ]
      : undefined,
  }

  const [pacientes, total] = await Promise.all([
    prisma.paciente.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.paciente.count({ where }),
  ])

  return NextResponse.json({ pacientes, total, page, pages: Math.ceil(total / limit) })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const body = await req.json()
  const paciente = await prisma.paciente.create({
    data: {
      ...body,
      consultorioId: session.user.consultorioId,
      fecha_nacimiento: body.fecha_nacimiento ? new Date(body.fecha_nacimiento) : null,
    },
  })

  // Crear odontograma vacío
  const dientesBase: Record<string, string> = {}
  ;[...Array.from({ length: 8 }, (_, i) => 11 + i),
    ...Array.from({ length: 8 }, (_, i) => 21 + i),
    ...Array.from({ length: 8 }, (_, i) => 31 + i),
    ...Array.from({ length: 8 }, (_, i) => 41 + i),
  ].forEach(n => { dientesBase[String(n)] = 'sano' })

  await prisma.odontograma.create({
    data: { pacienteId: paciente.id, datos_json: dientesBase },
  })

  return NextResponse.json(paciente, { status: 201 })
}
