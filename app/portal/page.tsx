'use client'
// TODO: aplicar diseño
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function PortalLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await fetch('/api/portal/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    setLoading(false)
    if (res.ok) {
      router.push('/portal/dashboard')
    } else {
      setError('Correo o contraseña incorrectos')
    }
  }

  return (
    <main>
      <h1>OdontoDesk</h1>
      <h2>Portal del Paciente</h2>
      <p>Accede para consultar tus citas, expediente y pagos.</p>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email">Correo electrónico</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
        </div>
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? 'Accediendo...' : 'Entrar'}
        </button>
      </form>
      <p>Tu acceso es activado por el consultorio. Contacta a recepción si no puedes entrar.</p>
    </main>
  )
}
