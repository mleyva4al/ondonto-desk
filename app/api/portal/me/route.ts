import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { jwtVerify } from 'jose'

const SECRET = new TextEncoder().encode(process.env.NEXTAUTH_SECRET || 'portal-secret')

export async function GET(req: NextRequest) {
  const token = req.cookies.get('portal_token')?.value
  if (!token) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  try {
    const { payload } = await jwtVerify(token, SECRET)
    const pacienteId = payload.sub as string

    const paciente = await prisma.paciente.findUnique({
      where: { id: pacienteId },
      include: {
        citas: {
          include: { dentista: { select: { nombre: true } } },
          orderBy: { fecha: 'desc' },
          take: 20,
        },
        pagos: {
          include: { abonos: true },
          orderBy: { fecha: 'desc' },
        },
        expedientes: {
          include: { dentista: { select: { nombre: true } }, tratamiento: true },
          orderBy: { fecha: 'desc' },
        },
        consultorio: { select: { nombre: true, telefono: true, direccion: true } },
      },
    })

    if (!paciente) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

    // No enviar datos sensibles
    const { portal_password, ...datosPublicos } = paciente
    void portal_password // Use the value to suppress unused variable warning
    return NextResponse.json(datosPublicos)
  } catch {
    return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
  }
}
