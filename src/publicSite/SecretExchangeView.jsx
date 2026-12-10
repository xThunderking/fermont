import { Link } from 'react-router-dom'
import PublicHeader from './components/PublicHeader.jsx'
import SecretExchangeForm from './components/SecretExchangeForm.jsx'
import { publicSiteConfig } from './siteConfig.js'
import './publicSite.css'

function SecretExchangeView() {
  return (
    <div className="public-site">
      <a className="public-skip-link" href="#contenido">Saltar al contenido</a>
      <PublicHeader whatsapp={publicSiteConfig.whatsapp} />
      <main id="contenido">
        <SecretExchangeForm />
      </main>
      <footer className="public-footer">
        <Link className="public-footer-brand" to="/">
          <strong>Fermont</strong><span>Skin &amp; Beauty Studio</span>
        </Link>
        <p>Imagen · Cuidado · Confianza</p>
        <div>
          <span>© {new Date().getFullYear()} Fermont</span>
          <Link to="/aviso-privacidad">Aviso de privacidad</Link>
          <Link to="/">Volver al inicio</Link>
        </div>
      </footer>
    </div>
  )
}

export default SecretExchangeView
