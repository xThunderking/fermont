import { useCallback, useEffect, useState } from 'react'
import { getFunctions, httpsCallable } from 'firebase/functions'
import { useNavigate } from 'react-router-dom'
import { app } from '../../services/firebase.js'

function SecretExchangeRegistrationsView() {
  const navigate = useNavigate()
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadRegistrations = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const listRegistrations = httpsCallable(getFunctions(app, 'us-central1'), 'listSecretExchangeRegistrations')
      const response = await listRegistrations()
      setRegistrations(Array.isArray(response.data?.registrations) ? response.data.registrations : [])
    } catch {
      setRegistrations([])
      setError('No se pudieron cargar los registros. Inténtalo de nuevo.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const listRegistrations = httpsCallable(getFunctions(app, 'us-central1'), 'listSecretExchangeRegistrations')
    listRegistrations()
      .then((response) => {
        if (active) setRegistrations(Array.isArray(response.data?.registrations) ? response.data.registrations : [])
      })
      .catch(() => {
        if (active) setError('No se pudieron cargar los registros. Inténtalo de nuevo.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  return (
    <section className="module-screen exchange-admin">
      <div className="module-screen-head">
        <button type="button" className="main-button secondary" onClick={() => navigate('/app')}>
          Regresar al menú principal
        </button>
        <div>
          <h1>Intercambio</h1>
          <p className="subtitle">Personas registradas en el intercambio familiar.</p>
        </div>
      </div>

      <div className="exchange-admin-heading">
        <h2>Participantes</h2>
        {!loading && !error && <span>{registrations.length} {registrations.length === 1 ? 'registrado' : 'registrados'}</span>}
        <button type="button" className="main-button secondary" onClick={loadRegistrations} disabled={loading}>
          Actualizar
        </button>
      </div>

      {loading && <p className="subtitle" role="status">Cargando participantes...</p>}
      {error && <p className="error-text" role="alert">{error}</p>}
      {!loading && !error && registrations.length === 0 && <p className="subtitle">Todavía no hay participantes registrados.</p>}
      {!loading && !error && registrations.length > 0 && (
        <ul className="exchange-admin-list">
          {registrations.map(({ name, phone }) => (
            <li className="exchange-admin-row" key={phone}>
              <span className="exchange-admin-avatar" aria-hidden="true">{name.trim().charAt(0).toLocaleUpperCase('es-MX') || '•'}</span>
              <div>
                <strong>{name || 'Sin nombre'}</strong>
                <span>{phone || 'Sin número'}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default SecretExchangeRegistrationsView
