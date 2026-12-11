import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getFunctions, httpsCallable } from 'firebase/functions'
import { app } from '../../services/firebase.js'
import PublicIcon from './PublicIcon.jsx'
import './secretExchangeForm.css'

const sizes = [
  { value: 'CH', label: 'Chico', scale: 0.78 },
  { value: 'M', label: 'Mediano', scale: 0.88 },
  { value: 'G', label: 'Largo', scale: 0.98 },
  { value: 'XG', label: 'Extra largo', scale: 1.08 },
]

const colors = [
  { name: 'Negro', hex: '#24232a' },
  { name: 'Blanco', hex: '#ffffff' },
  { name: 'Gris', hex: '#92939e' },
  { name: 'Crema', hex: '#faedcb' },
  { name: 'Beige', hex: '#d9c1a4' },
  { name: 'Café', hex: '#815342' },
  { name: 'Vino', hex: '#853048' },
  { name: 'Rojo', hex: '#d84849' },
  { name: 'Rosa', hex: '#ed94b0' },
  { name: 'Coral', hex: '#f47b72' },
  { name: 'Naranja', hex: '#ed8a3f' },
  { name: 'Amarillo', hex: '#f8ce51' },
  { name: 'Olivo', hex: '#929344' },
  { name: 'Verde', hex: '#3e815c' },
  { name: 'Menta', hex: '#8dcdb0' },
  { name: 'Turquesa', hex: '#36b4b1' },
  { name: 'Celeste', hex: '#8acbf4' },
  { name: 'Azul', hex: '#4173c6' },
  { name: 'Marino', hex: '#283a69' },
  { name: 'Lila', hex: '#c0a2ed' },
  { name: 'Morado', hex: '#8054b3' },
]

function HoodieIcon() {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17 11c0-5 3-8 7-8s7 3 7 8l6 3 6 13-6 3-3-6v19H14V24l-3 6-6-3 6-13 6-3Z" fill="currentColor" fillOpacity=".08" />
      <path d="M17 11c1 4 3 6 7 6s6-2 7-6M20 10c0-3 1.5-5 4-5s4 2 4 5M21 17v6m6-6v6M19 31h10l2 7H17l2-7ZM14 40h20" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 5 5 9-10" />
    </svg>
  )
}

function ExchangeGift() {
  return (
    <div className="exchange-art" aria-hidden="true">
      <div className="exchange-art-orbit" />
      <div className="exchange-gift">
        <span className="exchange-gift-bow" />
        <span className="exchange-gift-box" />
        <span className="exchange-gift-lid" />
      </div>
      <span className="exchange-sparkle exchange-sparkle-top">✦</span>
      <span className="exchange-sparkle exchange-sparkle-right">✧</span>
      <span className="exchange-sparkle exchange-sparkle-bottom">✦</span>
      <span className="exchange-sparkle exchange-sparkle-left">✧</span>
    </div>
  )
}

export default function SecretExchangeForm() {
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [selectedColors, setSelectedColors] = useState([])
  const [colorError, setColorError] = useState(false)
  const firstColor = useRef(null)
  const confirmation = useRef(null)

  useEffect(() => {
    if (status === 'success') confirmation.current?.focus()
  }, [status])

  function toggleColor(name) {
    setSelectedColors((current) => current.includes(name)
      ? current.filter((color) => color !== name)
      : [...current, name])
    setColorError(false)
  }

  async function submit(event) {
    event.preventDefault()
    if (status === 'sending') return
    if (selectedColors.length === 0) {
      setColorError(true)
      firstColor.current?.focus()
      return
    }

    const data = new FormData(event.currentTarget)
    setStatus('sending')
    setError('')

    try {
      const register = httpsCallable(getFunctions(app, 'us-central1'), 'registerSecretExchange')
      await register({
        name: data.get('name'),
        phone: data.get('phone'),
        size: data.get('size'),
        colors: selectedColors.join(', '),
        consent: data.get('consent') === 'on',
      })
      setSelectedColors([])
      setStatus('success')
    } catch (err) {
      if (err.code === 'functions/already-exists') {
        setError('Este número de WhatsApp ya está registrado en el intercambio.')
      } else if (err.code === 'functions/invalid-argument') {
        setError('Revisa tu nombre, número, talla y colores, y acepta recibir el resultado.')
      } else if (err.code === 'functions/failed-precondition') {
        setError('El registro para el intercambio ya está cerrado.')
      } else {
        setError('No fue posible guardar tu registro. Inténtalo de nuevo más tarde.')
      }
      setStatus('idle')
    }
  }

  return (
    <section className="exchange-page" id="intercambio" aria-labelledby="exchange-title">
      <div className="exchange-layout">
        <div className="exchange-hero">
          <h1 id="exchange-title">Intercambio <em>Familiar</em></h1>
          <ExchangeGift />
        </div>

        {status === 'success' ? (
          <div className="exchange-card exchange-confirmation" ref={confirmation} tabIndex={-1} aria-labelledby="exchange-confirmation-title">
            <span className="exchange-confirmation-icon"><CheckIcon /></span>
            <h2 id="exchange-confirmation-title">¡Ya estás en el intercambio!</h2>
            <p>Cuando se haga el sorteo, recibirás por WhatsApp el nombre de quien te tocó.</p>
            <button className="exchange-secondary" type="button" onClick={() => setStatus('idle')}>Registrar a otra persona</button>
          </div>
        ) : (
          <form className="exchange-card" onSubmit={submit} aria-labelledby="exchange-form-title" aria-busy={status === 'sending'}>
            <h2 id="exchange-form-title">Confirma tu participación</h2>
            <fieldset className="exchange-form-fields" disabled={status === 'sending'} aria-label="Datos de registro">
              <div className="exchange-contact-grid">
                <label className="exchange-field">
                  <span>Nombre</span>
                  <input name="name" required minLength={2} maxLength={100} autoComplete="given-name" placeholder="Tu nombre" />
                </label>
                <label className="exchange-field">
                  <span>Tu WhatsApp</span>
                  <span className="exchange-phone">
                    <span className="exchange-phone-prefix" aria-hidden="true">🇲🇽 +52</span>
                    <input name="phone" type="tel" required inputMode="numeric" pattern="[0-9]{10}" maxLength={10} autoComplete="tel-national" placeholder="10 dígitos" aria-describedby="exchange-phone-help" onChange={(event) => { event.currentTarget.value = event.currentTarget.value.replace(/[^0-9]/g, '').slice(0, 10) }} />
                  </span>
                  <span id="exchange-phone-help" className="exchange-visually-hidden">Número de México, 10 dígitos sin el prefijo más 52.</span>
                </label>
              </div>

              <fieldset className="exchange-group" aria-describedby="exchange-size-help">
                <legend>Talla de sudadera</legend>
                <p className="exchange-hint" id="exchange-size-help">Elige una talla.</p>
                <div className="exchange-size-grid">
                  {sizes.map(({ value, label, scale }) => (
                    <label className="exchange-choice exchange-size" key={value}>
                      <input type="radio" name="size" value={value} required />
                      <span className="exchange-size-card">
                        <span className="exchange-size-check"><CheckIcon /></span>
                        <span className="exchange-hoodie" style={{ '--hoodie-scale': scale }}><HoodieIcon /></span>
                        <strong>{value}</strong>
                        <span>{label}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="exchange-group" aria-describedby={colorError ? 'exchange-colors-help exchange-colors-error' : 'exchange-colors-help'}>
                <legend>Colores preferidos</legend>
                <div className="exchange-palette-heading">
                  <p className="exchange-hint" id="exchange-colors-help">Elige uno o varios.</p>
                  <span className="exchange-color-count" aria-hidden="true">{selectedColors.length} {selectedColors.length === 1 ? 'elegido' : 'elegidos'}</span>
                </div>
                <div className="exchange-palette">
                  {colors.map(({ name, hex }, index) => (
                    <label className="exchange-choice exchange-color" key={name}>
                      <input type="checkbox" ref={index === 0 ? firstColor : undefined} checked={selectedColors.includes(name)} onChange={() => toggleColor(name)} aria-describedby={colorError && index === 0 ? 'exchange-colors-error' : undefined} />
                      <span className="exchange-color-card">
                        <span className="exchange-swatch" style={{ '--swatch': hex }}><span><CheckIcon /></span></span>
                        <span>{name}</span>
                      </span>
                    </label>
                  ))}
                </div>
                {colorError && <p id="exchange-colors-error" className="exchange-error" role="alert">Elige al menos un color.</p>}
              </fieldset>

              <div className="exchange-consent">
                <div className="exchange-consent-check">
                  <input type="checkbox" id="exchange-consent" name="consent" required />
                  <label htmlFor="exchange-consent">Acepto recibir por WhatsApp de Fermont el resultado del intercambio y compartir mi nombre, talla y colores con quien me regalará.</label>
                </div>
                <Link to="/aviso-privacidad" target="_blank" rel="noopener">Aviso de privacidad</Link>
              </div>

              {error && <p className="exchange-error" role="alert">{error}</p>}
              <button className="exchange-submit" type="submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'Guardando tu registro…' : 'Quiero participar'}
                {status === 'sending' ? <span className="exchange-spinner" aria-hidden="true" /> : <PublicIcon name="arrow" />}
              </button>
            </fieldset>
          </form>
        )}
      </div>
    </section>
  )
}
