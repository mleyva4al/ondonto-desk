'use client'
// TODO: aplicar diseño
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import NavBar from '@/components/NavBar'
import Link from 'next/link'

interface Cotizacion {
  id: string
  fecha: string
  validez_dias: number
  estatus: string
  notas: string | null
  total: number
  paciente: { id: string; nombre: string; apellido: string; telefono: string; email: string | null }
  consultorio: { nombre: string; direccion: string; telefono: string }
  items: Array<{
    id: string
    descripcion: string
    cantidad: number
    precio_unitario: number
    subtotal: number
  }>
}

const ESTATUSES = ['BORRADOR', 'ENVIADA', 'ACEPTADA', 'RECHAZADA']

export default function CotizacionDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [cotizacion, setCotizacion] = useState<Cotizacion | null>(null)
  const [loading, setLoading] = useState(true)
  const [nuevoEstatus, setNuevoEstatus] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch(`/api/cotizaciones/${id}`)
      .then(r => r.json())
      .then(d => { setCotizacion(d); setLoading(false) })
  }, [id])

  async function handleCambiarEstatus() {
    setSaving(true)
    const res = await fetch(`/api/cotizaciones/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estatus: nuevoEstatus }),
    })
    if (res.ok) {
      const d = await res.json()
      setCotizacion(prev => prev ? { ...prev, estatus: d.estatus } : prev)
    }
    setSaving(false)
    setNuevoEstatus('')
  }

  async function handleEliminar() {
    if (!confirm('¿Eliminar esta cotización?')) return
    await fetch(`/api/cotizaciones/${id}`, { method: 'DELETE' })
    router.push('/cotizaciones')
  }

  function descargarPDF() {
    if (!cotizacion) return
    // Generación de PDF en el cliente usando jsPDF
    import('jspdf').then(({ jsPDF }) => {
      const doc = new jsPDF()
      const margen = 20
      let y = margen

      doc.setFontSize(18)
      doc.text('OdontoDesk - Cotización', margen, y); y += 10

      doc.setFontSize(11)
      doc.text(cotizacion.consultorio.nombre, margen, y); y += 6
      doc.text(cotizacion.consultorio.direccion, margen, y); y += 6
      doc.text(`Tel: ${cotizacion.consultorio.telefono}`, margen, y); y += 10

      doc.setFontSize(12)
      doc.text(`Cotización #${cotizacion.id.slice(-8).toUpperCase()}`, margen, y); y += 6
      doc.text(`Fecha: ${new Date(cotizacion.fecha).toLocaleDateString('es-MX')}`, margen, y); y += 6
      doc.text(`Válida por: ${cotizacion.validez_dias} días`, margen, y); y += 10

      doc.text('Paciente:', margen, y); y += 6
      doc.setFontSize(11)
      doc.text(`${cotizacion.paciente.nombre} ${cotizacion.paciente.apellido}`, margen + 4, y); y += 5
      doc.text(`Tel: ${cotizacion.paciente.telefono}`, margen + 4, y); y += 10

      doc.setFontSize(12)
      doc.text('Conceptos:', margen, y); y += 6

      // Encabezado tabla
      doc.setFontSize(10)
      doc.text('Descripción', margen, y)
      doc.text('Cant.', 120, y)
      doc.text('P. Unit.', 140, y)
      doc.text('Subtotal', 170, y)
      y += 2
      doc.line(margen, y, 195, y); y += 5

      cotizacion.items.forEach(item => {
        doc.text(item.descripcion.slice(0, 45), margen, y)
        doc.text(String(item.cantidad), 120, y)
        doc.text(`$${item.precio_unitario.toLocaleString('es-MX')}`, 140, y)
        doc.text(`$${item.subtotal.toLocaleString('es-MX')}`, 170, y)
        y += 7
      })

      y += 3
      doc.line(margen, y, 195, y); y += 6
      doc.setFontSize(13)
      doc.text(`Total: $${cotizacion.total.toLocaleString('es-MX')}`, 140, y); y += 10

      if (cotizacion.notas) {
        doc.setFontSize(10)
        doc.text(`Notas: ${cotizacion.notas}`, margen, y)
      }

      doc.save(`cotizacion-${cotizacion.id.slice(-8)}.pdf`)
    })
  }

  if (loading) return <div><NavBar /><main><p>Cargando...</p></main></div>
  if (!cotizacion) return <div><NavBar /><main><p>No encontrado</p></main></div>

  return (
    <div>
      <NavBar />
      <main>
        <h1>Cotización</h1>
        <p><Link href="/cotizaciones">← Volver a cotizaciones</Link></p>

        <section>
          <h2>{cotizacion.consultorio.nombre}</h2>
          <p>{cotizacion.consultorio.direccion} | Tel: {cotizacion.consultorio.telefono}</p>
        </section>

        <section>
          <h2>Datos de la cotización</h2>
          <dl>
            <dt>Folio</dt>
            <dd>{cotizacion.id.slice(-8).toUpperCase()}</dd>
            <dt>Fecha</dt>
            <dd>{new Date(cotizacion.fecha).toLocaleDateString('es-MX')}</dd>
            <dt>Validez</dt>
            <dd>{cotizacion.validez_dias} días</dd>
            <dt>Paciente</dt>
            <dd>
              <Link href={`/pacientes/${cotizacion.paciente.id}`}>
                {cotizacion.paciente.nombre} {cotizacion.paciente.apellido}
              </Link>
              {' '} | Tel: {cotizacion.paciente.telefono}
            </dd>
            <dt>Estatus</dt>
            <dd>
              {cotizacion.estatus}
              <select value={nuevoEstatus} onChange={e => setNuevoEstatus(e.target.value)}>
                <option value="">Cambiar estatus...</option>
                {ESTATUSES.filter(s => s !== cotizacion.estatus).map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              {nuevoEstatus && (
                <button onClick={handleCambiarEstatus} disabled={saving}>
                  {saving ? 'Guardando...' : 'Aplicar'}
                </button>
              )}
            </dd>
          </dl>
        </section>

        <section>
          <h2>Conceptos</h2>
          <table>
            <thead>
              <tr>
                <th>Descripción</th>
                <th>Cantidad</th>
                <th>Precio unitario</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {cotizacion.items.map(item => (
                <tr key={item.id}>
                  <td>{item.descripcion}</td>
                  <td>{item.cantidad}</td>
                  <td>${item.precio_unitario.toLocaleString('es-MX')}</td>
                  <td>${item.subtotal.toLocaleString('es-MX')}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3}><strong>Total</strong></td>
                <td><strong>${cotizacion.total.toLocaleString('es-MX')}</strong></td>
              </tr>
            </tfoot>
          </table>
        </section>

        {cotizacion.notas && (
          <section>
            <h2>Notas</h2>
            <p>{cotizacion.notas}</p>
          </section>
        )}

        <div>
          <button onClick={descargarPDF}>Descargar PDF</button>
          <button onClick={handleEliminar}>Eliminar cotización</button>
        </div>
      </main>
    </div>
  )
}
