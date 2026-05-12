import { PrismaClient, Rol, EstadoCita, EstatusExpediente, MetodoPago } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Consultorio
  const consultorio = await prisma.consultorio.create({
    data: {
      nombre: 'Clínica Dental Sonrisa',
      direccion: 'Av. Principal 123, Col. Centro',
      telefono: '555-1234-567',
      logo_url: null,
    },
  })

  // Usuarios
  const hash = (p: string) => bcrypt.hashSync(p, 10)

  const admin = await prisma.user.create({
    data: {
      nombre: 'Admin Principal',
      email: 'admin@dental.com',
      password: hash('admin123'),
      rol: Rol.ADMIN,
      consultorioId: consultorio.id,
    },
  })

  const dentista1 = await prisma.user.create({
    data: {
      nombre: 'Dr. Carlos Mendoza',
      email: 'carlos@dental.com',
      password: hash('dental123'),
      rol: Rol.DENTIST,
      consultorioId: consultorio.id,
    },
  })

  const dentista2 = await prisma.user.create({
    data: {
      nombre: 'Dra. Laura Vega',
      email: 'laura@dental.com',
      password: hash('dental123'),
      rol: Rol.DENTIST,
      consultorioId: consultorio.id,
    },
  })

  const recepcionista = await prisma.user.create({
    data: {
      nombre: 'Ana García',
      email: 'ana@dental.com',
      password: hash('recep123'),
      rol: Rol.RECEPTIONIST,
      consultorioId: consultorio.id,
    },
  })

  // Tratamientos
  const tratamientos = await Promise.all([
    prisma.tratamiento.create({ data: { nombre: 'Limpieza dental', descripcion: 'Profilaxis completa', precio_base: 500 } }),
    prisma.tratamiento.create({ data: { nombre: 'Extracción simple', descripcion: 'Extracción de pieza dental', precio_base: 800 } }),
    prisma.tratamiento.create({ data: { nombre: 'Endodoncia', descripcion: 'Tratamiento de conducto', precio_base: 3500 } }),
    prisma.tratamiento.create({ data: { nombre: 'Corona de porcelana', descripcion: 'Colocación de corona estética', precio_base: 5000 } }),
    prisma.tratamiento.create({ data: { nombre: 'Blanqueamiento', descripcion: 'Blanqueamiento dental profesional', precio_base: 2500 } }),
    prisma.tratamiento.create({ data: { nombre: 'Ortodoncia', descripcion: 'Aparato correctivo mensual', precio_base: 1200 } }),
  ])

  // Pacientes
  const pacientesData = [
    { nombre: 'María', apellido: 'López Torres', telefono: '555-001-1111', email: 'maria@email.com', fecha_nacimiento: new Date('1990-03-15'), alergias: 'Penicilina' },
    { nombre: 'Juan', apellido: 'Martínez Ruiz', telefono: '555-002-2222', email: 'juan@email.com', fecha_nacimiento: new Date('1985-07-22'), alergias: null },
    { nombre: 'Sofía', apellido: 'Hernández Cruz', telefono: '555-003-3333', email: 'sofia@email.com', fecha_nacimiento: new Date('2001-11-08'), alergias: 'Ibuprofeno' },
    { nombre: 'Roberto', apellido: 'García Pérez', telefono: '555-004-4444', email: null, fecha_nacimiento: new Date('1978-01-30'), alergias: null },
    { nombre: 'Carmen', apellido: 'Jiménez Soto', telefono: '555-005-5555', email: 'carmen@email.com', fecha_nacimiento: new Date('1995-06-12'), alergias: null },
    { nombre: 'Luis', apellido: 'Morales Díaz', telefono: '555-006-6666', email: null, fecha_nacimiento: new Date('1988-09-25'), alergias: 'Látex' },
    { nombre: 'Patricia', apellido: 'Reyes Fuentes', telefono: '555-007-7777', email: 'patricia@email.com', fecha_nacimiento: new Date('2003-04-18'), alergias: null },
    { nombre: 'Miguel', apellido: 'Torres Sandoval', telefono: '555-008-8888', email: 'miguel@email.com', fecha_nacimiento: new Date('1972-12-05'), alergias: null },
    { nombre: 'Isabel', apellido: 'Flores Medina', telefono: '555-009-9999', email: null, fecha_nacimiento: new Date('1998-08-20'), alergias: 'Aspirina' },
    { nombre: 'Diego', apellido: 'Ramírez Castro', telefono: '555-010-0000', email: 'diego@email.com', fecha_nacimiento: new Date('1993-02-14'), alergias: null },
  ]

  const pacientes = await Promise.all(
    pacientesData.map(p =>
      prisma.paciente.create({
        data: { ...p, consultorioId: consultorio.id, direccion: 'Col. Centro, Ciudad' },
      })
    )
  )

  // Odontogramas base para cada paciente
  const dientesBase: Record<string, string> = {}
  for (let i = 11; i <= 18; i++) dientesBase[String(i)] = 'sano'
  for (let i = 21; i <= 28; i++) dientesBase[String(i)] = 'sano'
  for (let i = 31; i <= 38; i++) dientesBase[String(i)] = 'sano'
  for (let i = 41; i <= 48; i++) dientesBase[String(i)] = 'sano'

  await Promise.all(
    pacientes.map(p =>
      prisma.odontograma.create({
        data: { pacienteId: p.id, datos_json: { ...dientesBase } },
      })
    )
  )

  // Citas esta semana
  const hoy = new Date()
  const lunes = new Date(hoy)
  lunes.setDate(hoy.getDate() - hoy.getDay() + 1)

  const citasData = [
    { offset: 0, paciente: 0, dentista: dentista1, hora_inicio: '09:00', hora_fin: '09:30', estado: EstadoCita.CONFIRMADA, motivo: 'Limpieza dental' },
    { offset: 0, paciente: 1, dentista: dentista2, hora_inicio: '10:00', hora_fin: '11:00', estado: EstadoCita.PROGRAMADA, motivo: 'Revisión general' },
    { offset: 0, paciente: 2, dentista: dentista1, hora_inicio: '11:30', hora_fin: '12:30', estado: EstadoCita.COMPLETADA, motivo: 'Extracción' },
    { offset: 1, paciente: 3, dentista: dentista1, hora_inicio: '09:00', hora_fin: '10:00', estado: EstadoCita.PROGRAMADA, motivo: 'Endodoncia' },
    { offset: 1, paciente: 4, dentista: dentista2, hora_inicio: '10:30', hora_fin: '11:00', estado: EstadoCita.CONFIRMADA, motivo: 'Blanqueamiento' },
    { offset: 2, paciente: 5, dentista: dentista1, hora_inicio: '09:30', hora_fin: '10:30', estado: EstadoCita.PROGRAMADA, motivo: 'Ortodoncia control' },
    { offset: 2, paciente: 6, dentista: dentista2, hora_inicio: '11:00', hora_fin: '12:00', estado: EstadoCita.PROGRAMADA, motivo: 'Limpieza dental' },
    { offset: 3, paciente: 7, dentista: dentista1, hora_inicio: '10:00', hora_fin: '11:30', estado: EstadoCita.PROGRAMADA, motivo: 'Corona de porcelana' },
    { offset: 4, paciente: 8, dentista: dentista2, hora_inicio: '09:00', hora_fin: '09:30', estado: EstadoCita.PROGRAMADA, motivo: 'Revisión' },
    { offset: 4, paciente: 9, dentista: dentista1, hora_inicio: '14:00', hora_fin: '15:00', estado: EstadoCita.CANCELADA, motivo: 'Extracción molar' },
  ]

  const citas = await Promise.all(
    citasData.map(c => {
      const fecha = new Date(lunes)
      fecha.setDate(lunes.getDate() + c.offset)
      return prisma.cita.create({
        data: {
          pacienteId: pacientes[c.paciente].id,
          dentistaId: c.dentista.id,
          consultorioId: consultorio.id,
          fecha,
          hora_inicio: c.hora_inicio,
          hora_fin: c.hora_fin,
          estado: c.estado,
          motivo: c.motivo,
        },
      })
    })
  )

  // Expedientes
  const exp1 = await prisma.expedienteClinico.create({
    data: {
      pacienteId: pacientes[0].id,
      dentistaId: dentista1.id,
      diagnostico: 'Caries en pieza 16, requiere endodoncia',
      tratamientoId: tratamientos[2].id,
      notas_clinicas: 'Paciente con sensibilidad en cuadrante superior derecho. Se inicia tratamiento de conducto.',
      costo: 3500,
      estatus: EstatusExpediente.EN_PROCESO,
    },
  })

  const exp2 = await prisma.expedienteClinico.create({
    data: {
      pacienteId: pacientes[1].id,
      dentistaId: dentista2.id,
      diagnostico: 'Limpieza profunda y aplicación de flúor',
      tratamientoId: tratamientos[0].id,
      notas_clinicas: 'Paciente con acumulación de sarro. Limpieza profunda realizada.',
      costo: 500,
      estatus: EstatusExpediente.COMPLETADO,
    },
  })

  const exp3 = await prisma.expedienteClinico.create({
    data: {
      pacienteId: pacientes[2].id,
      dentistaId: dentista1.id,
      diagnostico: 'Extracción de pieza 38 (muela del juicio)',
      tratamientoId: tratamientos[1].id,
      notas_clinicas: 'Extracción sin complicaciones. Se prescribió ibuprofeno.',
      costo: 800,
      estatus: EstatusExpediente.COMPLETADO,
    },
  })

  // Pagos
  const pago1 = await prisma.pago.create({
    data: {
      pacienteId: pacientes[0].id,
      consultorioId: consultorio.id,
      expedienteId: exp1.id,
      monto_total: 3500,
      monto_pagado: 1000,
      saldo: 2500,
      metodo_pago: MetodoPago.EFECTIVO,
    },
  })

  await prisma.abono.create({
    data: { pagoId: pago1.id, monto: 1000, metodo: MetodoPago.EFECTIVO, notas: 'Anticipo inicial' },
  })

  const pago2 = await prisma.pago.create({
    data: {
      pacienteId: pacientes[1].id,
      consultorioId: consultorio.id,
      expedienteId: exp2.id,
      monto_total: 500,
      monto_pagado: 500,
      saldo: 0,
      metodo_pago: MetodoPago.TARJETA,
    },
  })

  await prisma.abono.create({
    data: { pagoId: pago2.id, monto: 500, metodo: MetodoPago.TARJETA, notas: 'Pago completo' },
  })

  const pago3 = await prisma.pago.create({
    data: {
      pacienteId: pacientes[2].id,
      consultorioId: consultorio.id,
      expedienteId: exp3.id,
      monto_total: 800,
      monto_pagado: 800,
      saldo: 0,
      metodo_pago: MetodoPago.EFECTIVO,
    },
  })

  await prisma.abono.create({
    data: { pagoId: pago3.id, monto: 800, metodo: MetodoPago.EFECTIVO, notas: 'Pago en efectivo' },
  })

  // Inventario
  await Promise.all([
    prisma.inventario.create({ data: { consultorioId: consultorio.id, nombre: 'Guantes de látex', cantidad: 150, cantidad_minima: 50, unidad: 'pares' } }),
    prisma.inventario.create({ data: { consultorioId: consultorio.id, nombre: 'Mascarillas', cantidad: 80, cantidad_minima: 30, unidad: 'piezas' } }),
    prisma.inventario.create({ data: { consultorioId: consultorio.id, nombre: 'Jeringa anestesia', cantidad: 20, cantidad_minima: 25, unidad: 'piezas' } }),
    prisma.inventario.create({ data: { consultorioId: consultorio.id, nombre: 'Algodón dental', cantidad: 5, cantidad_minima: 10, unidad: 'rollos' } }),
    prisma.inventario.create({ data: { consultorioId: consultorio.id, nombre: 'Composite resina', cantidad: 12, cantidad_minima: 5, unidad: 'unidades' } }),
    prisma.inventario.create({ data: { consultorioId: consultorio.id, nombre: 'Anestesia lidocaína', cantidad: 40, cantidad_minima: 20, unidad: 'ampolletas' } }),
    prisma.inventario.create({ data: { consultorioId: consultorio.id, nombre: 'Baberos desechables', cantidad: 8, cantidad_minima: 20, unidad: 'paquetes' } }),
    prisma.inventario.create({ data: { consultorioId: consultorio.id, nombre: 'Hilo dental', cantidad: 30, cantidad_minima: 10, unidad: 'rollos' } }),
  ])

  console.log('✅ Seed completado:')
  console.log('  - Consultorio:', consultorio.nombre)
  console.log('  - Usuarios: admin, 2 dentistas, 1 recepcionista')
  console.log('  - Pacientes:', pacientes.length)
  console.log('  - Citas:', citas.length)
  console.log('  - Expedientes: 3')
  console.log('  - Pagos: 3')
  console.log('')
  console.log('Credenciales:')
  console.log('  admin@dental.com / admin123')
  console.log('  carlos@dental.com / dental123')
  console.log('  laura@dental.com / dental123')
  console.log('  ana@dental.com / recep123')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
