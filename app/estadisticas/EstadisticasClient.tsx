'use client'
// TODO: aplicar diseño
import { useEffect, useState } from 'react'

interface Estadisticas {
  totales: {
    pacientes: number
    citas: number
    ingresos: number
    saldoPendiente: number
    expedientes: number
  }
  ingresosPorMes: Record<string, number>
  citasPorMes: Record<string, number>
  pacientesPorMes: Record<string, number>
  citasPorEstado: Record<string, number>
  dentistasStats: Array<{ nombre: string; citas: number }>
}

function BarraSVG({
  datos,
  titulo,
  color = '#333',
  prefijo = '',
}: {
  datos: Record<string, number>
  titulo: string
  color?: string
  prefijo?: string
}) {
  const entradas = Object.entries(datos).sort(([a], [b]) => a.localeCompare(b))
  if (entradas.length === 0) return <p>Sin datos</p>

  const maxVal = Math.max(...entradas.map(([, v]) => v), 1)
  const W = 600
  const H = 200
  const padL = 50
  const padB = 40
  const barW = Math.max(20, (W - padL - 20) / entradas.length - 4)

  return (
    <section>
      <h3>{titulo}</h3>
      <svg viewBox={`0 0 ${W} ${H + padB}`} width="100%" role="img" aria-label={titulo}>
        {/* Eje Y */}
        <line x1={padL} y1={0} x2={padL} y2={H} stroke="#999" />
        {/* Eje X */}
        <line x1={padL} y1={H} x2={W} y2={H} stroke="#999" />

        {entradas.map(([key, val], i) => {
          const barH = (val / maxVal) * (H - 10)
          const x = padL + 4 + i * (barW + 4)
          const y = H - barH
          const label = key.length > 7 ? key.slice(5) : key
          return (
            <g key={key}>
              <rect x={x} y={y} width={barW} height={barH} fill={color} />
              <text x={x + barW / 2} y={H + 14} textAnchor="middle" fontSize="10" fill="#555">
                {label}
              </text>
              <text x={x + barW / 2} y={y - 3} textAnchor="middle" fontSize="10" fill="#333">
                {prefijo}{val.toLocaleString('es-MX')}
              </text>
            </g>
          )
        })}

        {/* Valor máx en eje Y */}
        <text x={padL - 4} y={10} textAnchor="end" fontSize="10" fill="#555">
          {prefijo}{maxVal.toLocaleString('es-MX')}
        </text>
      </svg>
    </section>
  )
}

export default function EstadisticasClient() {
  const [stats, setStats] = useState<Estadisticas | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/estadisticas')
      .then(r => { if (!r.ok) throw new Error('Error al cargar'); return r.json() })
      .then(d => { setStats(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  function descargarExcel(tipo: string) {
    window.location.href = `/api/export?tipo=${tipo}`
  }

  if (loading) return <p>Cargando estadísticas...</p>
  if (!stats) return <p>Error al cargar</p>

  return (
    <section>
      <section>
        <h2>Totales generales</h2>
        <dl>
          <dt>Total pacientes</dt>
          <dd>{stats.totales.pacientes}</dd>
          <dt>Total citas</dt>
          <dd>{stats.totales.citas}</dd>
          <dt>Total expedientes</dt>
          <dd>{stats.totales.expedientes}</dd>
          <dt>Ingresos totales</dt>
          <dd>${stats.totales.ingresos.toLocaleString('es-MX')}</dd>
          <dt>Saldo pendiente de cobro</dt>
          <dd>${stats.totales.saldoPendiente.toLocaleString('es-MX')}</dd>
        </dl>
      </section>

      <section>
        <h2>Exportar datos a Excel</h2>
        <button onClick={() => descargarExcel('pacientes')}>Exportar pacientes</button>
        <button onClick={() => descargarExcel('citas')}>Exportar citas</button>
        <button onClick={() => descargarExcel('pagos')}>Exportar pagos</button>
        <button onClick={() => descargarExcel('inventario')}>Exportar inventario</button>
      </section>

      <section>
        <h2>Gráficas últimos 12 meses</h2>
        <BarraSVG datos={stats.ingresosPorMes} titulo="Ingresos por mes ($)" color="#2a6" prefijo="$" />
        <BarraSVG datos={stats.citasPorMes} titulo="Citas por mes" color="#26a" />
        <BarraSVG datos={stats.pacientesPorMes} titulo="Pacientes nuevos por mes" color="#a62" />
      </section>

      <section>
        <h2>Citas por estado</h2>
        <table>
          <thead>
            <tr><th>Estado</th><th>Total</th></tr>
          </thead>
          <tbody>
            {Object.entries(stats.citasPorEstado).map(([estado, total]) => (
              <tr key={estado}>
                <td>{estado}</td>
                <td>{total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {stats.dentistasStats.length > 0 && (
        <section>
          <h2>Citas por dentista</h2>
          <table>
            <thead>
              <tr><th>Dentista</th><th>Citas atendidas</th></tr>
            </thead>
            <tbody>
              {stats.dentistasStats.map(d => (
                <tr key={d.nombre}>
                  <td>{d.nombre}</td>
                  <td>{d.citas}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </section>
  )
}
