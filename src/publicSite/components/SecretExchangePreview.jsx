import PublicIcon from './PublicIcon.jsx'
import './secretExchangePreview.css'

function SecretExchangePreview() {
  return (
    <section className="public-exchange" id="intercambio" aria-labelledby="exchange-title">
      <div className="public-exchange-inner">
        <div className="public-exchange-copy">
          <p className="public-eyebrow"><span /> Un detalle para compartir</p>
          <h2 id="exchange-title">La magia de dar, <em>el encanto de sorprender.</em></h2>
          <p>Estamos preparando un intercambio secreto para compartir momentos especiales en Fermont.</p>
          <div className="public-exchange-note">
            <span><PublicIcon name="sparkles" /></span>
            <p><strong>Algo bonito está por venir</strong>Pronto compartiremos los detalles para participar.</p>
          </div>
          <span className="public-exchange-preview-label">Vista previa · Registro aún no disponible</span>
        </div>

        <div className="public-exchange-card" aria-label="Vista previa del registro al intercambio secreto">
          <div className="public-exchange-card-top">
            <span className="public-exchange-gift" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 21h32v7H8zM11 28v13h26V28M24 21v20M24 21c-5 0-10-2-10-6a4 4 0 0 1 4-4c4 0 6 6 6 10Zm0 0c5 0 10-2 10-6a4 4 0 0 0-4-4c-4 0-6 6-6 10Z" />
              </svg>
            </span>
            <span>INTERCAMBIO SECRETO</span>
          </div>
          <h3>Un pequeño detalle,<br /><em>una gran sonrisa.</em></h3>
          <p className="public-exchange-card-intro">Así se verá el formulario para unirte.</p>
          <div className="public-exchange-fields">
            <label>Nombre completo<input disabled placeholder="Tu nombre" /></label>
            <label>Teléfono<input disabled placeholder="Tu número de contacto" /></label>
            <label>¿Qué te gustaría recibir?<textarea disabled placeholder="Cuéntanos un poco sobre tus gustos" rows="2" /></label>
          </div>
          <button type="button" disabled>Quiero participar <span aria-hidden="true">→</span></button>
          <p className="public-exchange-card-foot">Vista previa del formulario · Sin envío de datos</p>
        </div>
      </div>
    </section>
  )
}

export default SecretExchangePreview
