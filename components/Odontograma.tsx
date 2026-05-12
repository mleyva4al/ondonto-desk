'use client'
// TODO: aplicar diseño
import { useState } from 'react'

// Estados posibles de una pieza dental
const ESTADOS = ['sano', 'caries', 'obturado', 'corona', 'extraccion', 'implante', 'endodoncia', 'ausente']

// Dientes superiores: 18-11 (derecha a izquierda) y 21-28 (izquierda a derecha)
// Dientes inferiores: 48-41 (derecha a izquierda) y 31-38 (izquierda a derecha)
const SUPERIOR_DERECHO = [18, 17, 16, 15, 14, 13, 12, 11]
const SUPERIOR_IZQUIERDO = [21, 22, 23, 24, 25, 26, 27, 28]
const INFERIOR_DERECHO = [48, 47, 46, 45, 44, 43, 42, 41]
const INFERIOR_IZQUIERDO = [31, 32, 33, 34, 35, 36, 37, 38]

const COLORES: Record<string, string> = {
  sano: '#ffffff',
  caries: '#8B0000',
  obturado: '#4169E1',
  corona: '#FFD700',
  extraccion: '#FF4500',
  implante: '#32CD32',
  endodoncia: '#800080',
  ausente: '#A9A9A9',
}

interface OdontogramaProps {
  pacienteId: string
  initialData: Record<string, string>
  readonly?: boolean
}

export default function OdontogramaComponent({ pacienteId, initialData, readonly = false }: OdontogramaProps) {
  const [datos, setDatos] = useState<Record<string, string>>(initialData)
  const [selected, setSelected] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  function handleDienteClick(num: number) {
    if (readonly) return
    setSelected(num)
  }

  function handleEstadoChange(estado: string) {
    if (selected === null) return
    setDatos(prev => ({ ...prev, [String(selected)]: estado }))
  }

  async function handleSave() {
    setSaving(true)
    await fetch(`/api/pacientes/${pacienteId}/odontograma`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ datos_json: datos }),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function renderDiente(num: number) {
    const estado = datos[String(num)] || 'sano'
    const isSelected = selected === num
    return (
      <g
        key={num}
        onClick={() => handleDienteClick(num)}
        role={readonly ? undefined : 'button'}
        aria-label={`Diente ${num}: ${estado}`}
      >
        <rect
          width="28"
          height="28"
          rx="4"
          fill={COLORES[estado] || '#fff'}
          stroke={isSelected ? '#000' : '#555'}
          strokeWidth={isSelected ? 2.5 : 1}
        />
        <text x="14" y="19" textAnchor="middle" fontSize="10" fill="#333">{num}</text>
      </g>
    )
  }

  const GAP = 32

  return (
    <section>
      <h3>Odontograma</h3>

      <svg
        viewBox="0 0 540 200"
        width="100%"
        aria-label="Odontograma de 32 piezas dentales"
        role="img"
      >
        {/* Cuadrante superior derecho (18-11) */}
        {SUPERIOR_DERECHO.map((num, i) => (
          <g key={num} transform={`translate(${10 + i * GAP}, 10)`}>{renderDiente(num)}</g>
        ))}
        {/* Cuadrante superior izquierdo (21-28) */}
        {SUPERIOR_IZQUIERDO.map((num, i) => (
          <g key={num} transform={`translate(${10 + (8 + i) * GAP}, 10)`}>{renderDiente(num)}</g>
        ))}

        {/* Línea divisoria horizontal */}
        <line x1="10" y1="105" x2="530" y2="105" stroke="#999" strokeDasharray="4,3" />
        {/* Línea divisoria vertical */}
        <line x1="270" y1="0" x2="270" y2="200" stroke="#999" strokeDasharray="4,3" />

        {/* Cuadrante inferior derecho (48-41) */}
        {INFERIOR_DERECHO.map((num, i) => (
          <g key={num} transform={`translate(${10 + i * GAP}, 110)`}>{renderDiente(num)}</g>
        ))}
        {/* Cuadrante inferior izquierdo (31-38) */}
        {INFERIOR_IZQUIERDO.map((num, i) => (
          <g key={num} transform={`translate(${10 + (8 + i) * GAP}, 110)`}>{renderDiente(num)}</g>
        ))}
      </svg>

      {!readonly && (
        <section>
          {selected && (
            <div>
              <p>Diente seleccionado: <strong>{selected}</strong> — Estado actual: <strong>{datos[String(selected)] || 'sano'}</strong></p>
              <fieldset>
                <legend>Cambiar estado</legend>
                {ESTADOS.map(e => (
                  <label key={e}>
                    <input
                      type="radio"
                      name="estado"
                      value={e}
                      checked={datos[String(selected)] === e}
                      onChange={() => handleEstadoChange(e)}
                    />
                    {' '}{e}
                  </label>
                ))}
              </fieldset>
            </div>
          )}
          <button onClick={handleSave} disabled={saving}>
            {saving ? 'Guardando...' : 'Guardar odontograma'}
          </button>
          {saved && <span>Guardado</span>}
        </section>
      )}

      <section>
        <h4>Leyenda</h4>
        <ul>
          {ESTADOS.map(e => (
            <li key={e}>
              <span aria-hidden="true">■</span> {e}
            </li>
          ))}
        </ul>
      </section>
    </section>
  )
}
