import { useCallback, useEffect, useState } from 'react'
import { getFunctions, httpsCallable } from 'firebase/functions'
import { useNavigate } from 'react-router-dom'
import { app } from '../../services/firebase.js'
import { useAuthController } from '../../controllers/authController.jsx'

const deliveryLabels = {
  not_sent: 'Sin resultado enviado',
  pending: 'Pendiente de envío',
  sending: 'Enviando',
  accepted: 'Aceptado por WhatsApp · entrega sin confirmar',
  sent: 'Enviado · entrega sin confirmar',
  delivered: 'Entregado al teléfono',
  read: 'Leído',
  failed: 'No se entregó · requiere revisión',
  uncertain: 'Estado incierto · requiere revisión',
}

function SecretExchangeRegistrationsView() {
  const navigate = useNavigate()
  const { isAdmin } = useAuthController()
  const [registrations, setRegistrations] = useState([])
  const [exchange, setExchange] = useState({ status: 'open', accepted: 0, pending: 0, uncertain: 0 })
  const [loading, setLoading] = useState(true)
  const [finalizing, setFinalizing] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [resendPerson, setResendPerson] = useState(null)
  const [resendChoice, setResendChoice] = useState('same')
  const [alternatePhone, setAlternatePhone] = useState('')
  const [resending, setResending] = useState(false)

  const loadRegistrations = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const listRegistrations = httpsCallable(getFunctions(app, 'us-central1'), 'listSecretExchangeRegistrations')
      const response = await listRegistrations()
      setRegistrations(Array.isArray(response.data?.registrations) ? response.data.registrations : [])
      setExchange(response.data?.exchange || { status: 'open', accepted: 0, pending: 0, uncertain: 0 })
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
        if (active) {
          setRegistrations(Array.isArray(response.data?.registrations) ? response.data.registrations : [])
          setExchange(response.data?.exchange || { status: 'open', accepted: 0, pending: 0, uncertain: 0 })
        }
      })
      .catch(() => {
        if (active) setError('No se pudieron cargar los registros. Inténtalo de nuevo.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const handleFinalize = async () => {
    const message = exchange.status === 'open'
      ? 'Se cerrarán los registros, se hará el sorteo y se enviará por WhatsApp el resultado a cada participante. ¿Deseas continuar?'
      : 'Se intentará enviar los mensajes que aún estén pendientes. ¿Deseas continuar?'
    if (!window.confirm(message)) return
    setFinalizing(true)
    setError('')
    setNotice('')
    try {
      const finalize = httpsCallable(getFunctions(app, 'us-central1'), 'finalizeSecretExchange', { timeout: 540000 })
      await finalize()
      await loadRegistrations()
    } catch (err) {
      setError(err.message || 'No fue posible finalizar el intercambio. Inténtalo de nuevo.')
      await loadRegistrations()
      setError(err.message || 'No fue posible finalizar el intercambio. Inténtalo de nuevo.')
    } finally {
      setFinalizing(false)
    }
  }

  const handleTest = async () => {
    const confirmed = window.confirm(
      `Se realizará un sorteo de prueba con las ${registrations.length} personas registradas y se enviarán sus datos reales por WhatsApp. Los mensajes no indicarán que es una prueba. Al finalizar el intercambio se hará un sorteo nuevo y las asignaciones pueden cambiar. ¿Deseas continuar?`,
    )
    if (!confirmed) return
    setFinalizing(true)
    setError('')
    setNotice('')
    try {
      const runTest = httpsCallable(getFunctions(app, 'us-central1'), 'testSecretExchange', { timeout: 540000 })
      const response = await runTest()
      await loadRegistrations()
      setNotice(`Prueba terminada. Aceptados por WhatsApp: ${response.data.accepted}. Requieren revisión: ${response.data.uncertain}.`)
    } catch (err) {
      await loadRegistrations()
      setError(err.message || 'No fue posible realizar la prueba. Consulta el estado antes de volver a intentarlo.')
    } finally {
      setFinalizing(false)
    }
  }

  const handleResend = async (event) => {
    event.preventDefault()
    if (!resendPerson || resending) return
    const phone = resendChoice === 'same' ? resendPerson.phone : alternatePhone
    if (!/^\d{10}$/.test(phone)) {
      setError('El número debe contener exactamente 10 dígitos.')
      return
    }
    if (!window.confirm(`Se volverá a enviar el resultado de ${resendPerson.name} al número ${phone}. Este envío puede generar un cargo. ¿Deseas continuar?`)) return
    setResending(true)
    setError('')
    setNotice('')
    try {
      const resend = httpsCallable(getFunctions(app, 'us-central1'), 'resendSecretExchangeMessage', { timeout: 90000 })
      const response = await resend({ participantId: resendPerson.id, phone })
      setResendPerson(null)
      await loadRegistrations()
      setNotice(response.data?.status === 'accepted'
        ? 'WhatsApp aceptó el reenvío. Actualiza el panel para consultar la entrega.'
        : 'El reenvío requiere revisión. Actualiza el panel antes de intentarlo nuevamente.')
    } catch (err) {
      await loadRegistrations()
      setError(err.message || 'No fue posible reenviar el mensaje.')
    } finally {
      setResending(false)
    }
  }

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
      {notice && <p className="success-text" role="status">{notice}</p>}
      {!loading && !error && registrations.length === 0 && <p className="subtitle">Todavía no hay participantes registrados.</p>}
      {!loading && registrations.length > 0 && (
        <ul className="exchange-admin-list">
          {registrations.map((person) => (
            <li className="exchange-admin-row" key={person.id}>
              <span className="exchange-admin-avatar" aria-hidden="true">{person.name.trim().charAt(0).toLocaleUpperCase('es-MX') || '•'}</span>
              <div className="exchange-admin-person">
                <strong>{person.name || 'Sin nombre'}</strong>
                <span>{person.phone || 'Sin número'}</span>
                <small>{deliveryLabels[person.deliveryStatus] || 'Estado pendiente de confirmar'}</small>
                {person.deliveryErrorCode && <small>Código de WhatsApp: {person.deliveryErrorCode}</small>}
                {isAdmin && (
                  <button type="button" className="main-button secondary" disabled={loading || !person.canResend || finalizing || resending || exchange.testStatus === 'running'} onClick={() => {
                    setResendPerson(person)
                    setResendChoice('same')
                    setAlternatePhone('')
                    setError('')
                  }}>
                    Volver a mandar mensaje
                  </button>
                )}
                {resendPerson?.id === person.id && (
                  <form className="exchange-resend-form" onSubmit={handleResend}>
                    <fieldset disabled={resending}>
                      <legend>¿A qué número lo enviamos?</legend>
                      <label><input type="radio" name={`destination-${person.id}`} checked={resendChoice === 'same'} onChange={() => setResendChoice('same')} /> Al mismo número ({person.phone})</label>
                      <label><input type="radio" name={`destination-${person.id}`} checked={resendChoice === 'other'} onChange={() => setResendChoice('other')} /> A otro número</label>
                      {resendChoice === 'other' && (
                        <label>Otro número de WhatsApp
                          <input type="tel" required inputMode="numeric" pattern="[0-9]{10}" maxLength={10} value={alternatePhone} onChange={(event) => setAlternatePhone(event.target.value.replace(/[^0-9]/g, '').slice(0, 10))} placeholder="10 dígitos" />
                          <small>Se usará solo para este reenvío.</small>
                        </label>
                      )}
                      <div className="exchange-resend-actions">
                        <button type="submit" className="main-button">Enviar mensaje</button>
                        <button type="button" className="main-button secondary" onClick={() => setResendPerson(null)}>Cancelar</button>
                      </div>
                    </fieldset>
                  </form>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="exchange-admin-finish">
        {exchange.status === 'closed' && (
          <p className="subtitle" role="status">
            Registro cerrado. Aceptados por WhatsApp: {exchange.accepted}. Pendientes: {exchange.pending}. Requieren revisión: {exchange.uncertain}.
          </p>
        )}
        {isAdmin && (exchange.status === 'open' || exchange.pending > 0) && (
          <button type="button" className="main-button" onClick={handleFinalize} disabled={loading || finalizing || exchange.testStatus === 'running' || (exchange.status === 'open' && registrations.length < 2)}>
            {finalizing ? 'Procesando intercambio...' : exchange.status === 'open' ? 'Finalizar intercambio' : 'Enviar mensajes pendientes'}
          </button>
        )}
        {isAdmin && exchange.status === 'open' && (
          <button type="button" className="main-button secondary" onClick={handleTest} disabled={loading || finalizing || exchange.testStatus === 'running' || registrations.length < 2}>
            {finalizing ? 'Procesando...' : 'Finalizar prueba intercambio'}
          </button>
        )}
        {exchange.testStatus === 'running' && <p className="subtitle" role="status">La prueba está en curso. Actualiza el panel para consultar su estado.</p>}
        {exchange.testStatus === 'interrupted' && <p className="subtitle">La prueba anterior se interrumpió. Algunos mensajes podrían haberse enviado; revísalos antes de iniciar otra.</p>}
        {exchange.testStatus === 'completed' && !notice && <p className="subtitle">Última prueba — aceptados por WhatsApp: {exchange.testAccepted}. Requieren revisión: {exchange.testUncertain}.</p>}
        {exchange.status === 'open' && <p className="subtitle">La prueba utiliza datos reales. Al finalizar se realizará un sorteo nuevo, por lo que las asignaciones pueden cambiar.</p>}
        {exchange.uncertain > 0 && <p className="subtitle">Algunos mensajes requieren revisión antes de volver a enviarse.</p>}
        {exchange.status === 'open' && <p className="subtitle">El sorteo requiere al menos dos participantes y la plantilla aprobada de WhatsApp.</p>}
      </div>
    </section>
  )
}

export default SecretExchangeRegistrationsView
