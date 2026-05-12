'use client'
// TODO: aplicar diseño
import { useEffect, useState } from 'react'

interface Usuario {
  id: string
  nombre: string
  email: string
  rol: string
}

interface Tratamiento {
  id: string
  nombre: string
  descripcion: string | null
  precio_base: number
}

interface InventarioItem {
  id: string
  nombre: string
  cantidad: number
  cantidad_minima: number
  unidad: string
}

export default function ConfiguracionClient() {
  const [seccion, setSeccion] = useState<'usuarios' | 'tratamientos' | 'inventario' | 'backup'>('usuarios')
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [tratamientos, setTratamientos] = useState<Tratamiento[]>([])
  const [inventario, setInventario] = useState<InventarioItem[]>([])

  // Forms
  const [nuevoUsuario, setNuevoUsuario] = useState(false)
  const [formUsuario, setFormUsuario] = useState({ nombre: '', email: '', password: '', rol: 'RECEPTIONIST' })
  const [savingU, setSavingU] = useState(false)

  const [nuevoTrat, setNuevoTrat] = useState(false)
  const [formTrat, setFormTrat] = useState({ nombre: '', descripcion: '', precio_base: '' })
  const [savingT, setSavingT] = useState(false)

  const [nuevoInv, setNuevoInv] = useState(false)
  const [formInv, setFormInv] = useState({ nombre: '', cantidad: '', cantidad_minima: '', unidad: '' })
  const [savingI, setSavingI] = useState(false)

  const [editandoInv, setEditandoInv] = useState<string | null>(null)
  const [editFormInv, setEditFormInv] = useState<Partial<InventarioItem>>({})

  useEffect(() => {
    fetch('/api/usuarios').then(r => r.json()).then(d => setUsuarios(Array.isArray(d) ? d : []))
    fetch('/api/tratamientos').then(r => r.json()).then(d => setTratamientos(Array.isArray(d) ? d : []))
    fetch('/api/inventario').then(r => r.json()).then(d => setInventario(Array.isArray(d) ? d : []))
  }, [])

  async function handleCrearUsuario(e: React.FormEvent) {
    e.preventDefault()
    setSavingU(true)
    const res = await fetch('/api/usuarios', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formUsuario),
    })
    if (res.ok) {
      const u = await res.json()
      setUsuarios(prev => [...prev, u])
      setNuevoUsuario(false)
      setFormUsuario({ nombre: '', email: '', password: '', rol: 'RECEPTIONIST' })
    }
    setSavingU(false)
  }

  async function handleCrearTratamiento(e: React.FormEvent) {
    e.preventDefault()
    setSavingT(true)
    const res = await fetch('/api/tratamientos', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...formTrat, precio_base: parseFloat(formTrat.precio_base) }),
    })
    if (res.ok) {
      const t = await res.json()
      setTratamientos(prev => [...prev, t])
      setNuevoTrat(false)
      setFormTrat({ nombre: '', descripcion: '', precio_base: '' })
    }
    setSavingT(false)
  }

  async function handleEliminarTratamiento(id: string) {
    await fetch('/api/tratamientos', {
      method: 'DELETE', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    setTratamientos(prev => prev.filter(t => t.id !== id))
  }

  async function handleCrearInventario(e: React.FormEvent) {
    e.preventDefault()
    setSavingI(true)
    const res = await fetch('/api/inventario', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formInv,
        cantidad: parseFloat(formInv.cantidad),
        cantidad_minima: parseFloat(formInv.cantidad_minima),
      }),
    })
    if (res.ok) {
      const item = await res.json()
      setInventario(prev => [...prev, item])
      setNuevoInv(false)
      setFormInv({ nombre: '', cantidad: '', cantidad_minima: '', unidad: '' })
    }
    setSavingI(false)
  }

  async function handleActualizarInventario(id: string) {
    const res = await fetch('/api/inventario', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...editFormInv }),
    })
    if (res.ok) {
      const updated = await res.json()
      setInventario(prev => prev.map(i => i.id === id ? updated : i))
      setEditandoInv(null)
    }
  }

  return (
    <section>
      <nav>
        <button onClick={() => setSeccion('usuarios')} aria-pressed={seccion === 'usuarios'}>Usuarios</button>
        <button onClick={() => setSeccion('tratamientos')} aria-pressed={seccion === 'tratamientos'}>Tratamientos</button>
        <button onClick={() => setSeccion('inventario')} aria-pressed={seccion === 'inventario'}>Inventario</button>
        <button onClick={() => setSeccion('backup')} aria-pressed={seccion === 'backup'}>Backup</button>
      </nav>

      {seccion === 'backup' && (
        <section>
          <h2>Respaldo de datos</h2>
          <p>Descarga todos los datos del consultorio en formato JSON.</p>
          <button onClick={() => { window.location.href = '/api/backup' }}>
            Descargar backup completo (JSON)
          </button>
          <h2>Exportar a Excel</h2>
          <button onClick={() => { window.location.href = '/api/export?tipo=pacientes' }}>Pacientes</button>
          <button onClick={() => { window.location.href = '/api/export?tipo=citas' }}>Citas</button>
          <button onClick={() => { window.location.href = '/api/export?tipo=pagos' }}>Pagos</button>
          <button onClick={() => { window.location.href = '/api/export?tipo=inventario' }}>Inventario</button>
        </section>
      )}

      {seccion === 'usuarios' && (
        <section>
          <h2>Gestión de usuarios</h2>
          {!nuevoUsuario && <button onClick={() => setNuevoUsuario(true)}>+ Agregar usuario</button>}
          {nuevoUsuario && (
            <form onSubmit={handleCrearUsuario}>
              <h3>Nuevo usuario</h3>
              <div>
                <label htmlFor="u-nombre">Nombre *</label>
                <input id="u-nombre" required value={formUsuario.nombre}
                  onChange={e => setFormUsuario(p => ({ ...p, nombre: e.target.value }))} />
              </div>
              <div>
                <label htmlFor="u-email">Email *</label>
                <input id="u-email" type="email" required value={formUsuario.email}
                  onChange={e => setFormUsuario(p => ({ ...p, email: e.target.value }))} />
              </div>
              <div>
                <label htmlFor="u-password">Contraseña *</label>
                <input id="u-password" type="password" required value={formUsuario.password}
                  onChange={e => setFormUsuario(p => ({ ...p, password: e.target.value }))} />
              </div>
              <div>
                <label htmlFor="u-rol">Rol</label>
                <select id="u-rol" value={formUsuario.rol}
                  onChange={e => setFormUsuario(p => ({ ...p, rol: e.target.value }))}>
                  <option value="ADMIN">ADMIN</option>
                  <option value="DENTIST">DENTIST</option>
                  <option value="RECEPTIONIST">RECEPTIONIST</option>
                </select>
              </div>
              <button type="submit" disabled={savingU}>{savingU ? 'Guardando...' : 'Crear usuario'}</button>
              <button type="button" onClick={() => setNuevoUsuario(false)}>Cancelar</button>
            </form>
          )}
          <table>
            <thead>
              <tr><th>Nombre</th><th>Email</th><th>Rol</th></tr>
            </thead>
            <tbody>
              {usuarios.map(u => (
                <tr key={u.id}>
                  <td>{u.nombre}</td>
                  <td>{u.email}</td>
                  <td>{u.rol}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {seccion === 'tratamientos' && (
        <section>
          <h2>Catálogo de tratamientos</h2>
          {!nuevoTrat && <button onClick={() => setNuevoTrat(true)}>+ Agregar tratamiento</button>}
          {nuevoTrat && (
            <form onSubmit={handleCrearTratamiento}>
              <h3>Nuevo tratamiento</h3>
              <div>
                <label htmlFor="t-nombre">Nombre *</label>
                <input id="t-nombre" required value={formTrat.nombre}
                  onChange={e => setFormTrat(p => ({ ...p, nombre: e.target.value }))} />
              </div>
              <div>
                <label htmlFor="t-desc">Descripción</label>
                <input id="t-desc" value={formTrat.descripcion}
                  onChange={e => setFormTrat(p => ({ ...p, descripcion: e.target.value }))} />
              </div>
              <div>
                <label htmlFor="t-precio">Precio base *</label>
                <input id="t-precio" type="number" min="0" step="0.01" required value={formTrat.precio_base}
                  onChange={e => setFormTrat(p => ({ ...p, precio_base: e.target.value }))} />
              </div>
              <button type="submit" disabled={savingT}>{savingT ? 'Guardando...' : 'Crear'}</button>
              <button type="button" onClick={() => setNuevoTrat(false)}>Cancelar</button>
            </form>
          )}
          <table>
            <thead>
              <tr><th>Nombre</th><th>Descripción</th><th>Precio base</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {tratamientos.map(t => (
                <tr key={t.id}>
                  <td>{t.nombre}</td>
                  <td>{t.descripcion || '—'}</td>
                  <td>${t.precio_base.toLocaleString('es-MX')}</td>
                  <td>
                    <button onClick={() => handleEliminarTratamiento(t.id)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {seccion === 'inventario' && (
        <section>
          <h2>Inventario</h2>
          {!nuevoInv && <button onClick={() => setNuevoInv(true)}>+ Agregar artículo</button>}
          {nuevoInv && (
            <form onSubmit={handleCrearInventario}>
              <h3>Nuevo artículo</h3>
              <div>
                <label htmlFor="i-nombre">Nombre *</label>
                <input id="i-nombre" required value={formInv.nombre}
                  onChange={e => setFormInv(p => ({ ...p, nombre: e.target.value }))} />
              </div>
              <div>
                <label htmlFor="i-cantidad">Cantidad *</label>
                <input id="i-cantidad" type="number" min="0" required value={formInv.cantidad}
                  onChange={e => setFormInv(p => ({ ...p, cantidad: e.target.value }))} />
              </div>
              <div>
                <label htmlFor="i-min">Cantidad mínima *</label>
                <input id="i-min" type="number" min="0" required value={formInv.cantidad_minima}
                  onChange={e => setFormInv(p => ({ ...p, cantidad_minima: e.target.value }))} />
              </div>
              <div>
                <label htmlFor="i-unidad">Unidad *</label>
                <input id="i-unidad" required value={formInv.unidad}
                  onChange={e => setFormInv(p => ({ ...p, unidad: e.target.value }))} />
              </div>
              <button type="submit" disabled={savingI}>{savingI ? 'Guardando...' : 'Crear'}</button>
              <button type="button" onClick={() => setNuevoInv(false)}>Cancelar</button>
            </form>
          )}
          <table>
            <thead>
              <tr><th>Artículo</th><th>Cantidad</th><th>Mínimo</th><th>Unidad</th><th>Alerta</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {inventario.map(item => (
                <tr key={item.id}>
                  {editandoInv === item.id ? (
                    <>
                      <td>{item.nombre}</td>
                      <td>
                        <input
                          type="number"
                          value={editFormInv.cantidad ?? item.cantidad}
                          onChange={e => setEditFormInv(p => ({ ...p, cantidad: parseFloat(e.target.value) }))}
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          value={editFormInv.cantidad_minima ?? item.cantidad_minima}
                          onChange={e => setEditFormInv(p => ({ ...p, cantidad_minima: parseFloat(e.target.value) }))}
                        />
                      </td>
                      <td>{item.unidad}</td>
                      <td>—</td>
                      <td>
                        <button onClick={() => handleActualizarInventario(item.id)}>Guardar</button>
                        <button onClick={() => setEditandoInv(null)}>Cancelar</button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td>{item.nombre}</td>
                      <td>{item.cantidad}</td>
                      <td>{item.cantidad_minima}</td>
                      <td>{item.unidad}</td>
                      <td>{item.cantidad <= item.cantidad_minima ? 'STOCK BAJO' : 'OK'}</td>
                      <td>
                        <button onClick={() => { setEditandoInv(item.id); setEditFormInv({}) }}>Editar</button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </section>
  )
}
