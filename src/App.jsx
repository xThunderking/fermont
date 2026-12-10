import './App.css'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './controllers/authController.jsx'
import AdminRoute from './views/components/AdminRoute.jsx'
import ProtectedRoute from './views/components/ProtectedRoute.jsx'
import SystemLayout from './views/layouts/SystemLayout.jsx'
import ClientesView from './views/pages/ClientesView.jsx'
import ActivosView from './views/pages/ActivosView.jsx'
import LoginView from './views/pages/LoginView.jsx'
import MenuView from './views/pages/MenuView.jsx'
import NuevaValoracionView from './views/pages/NuevaValoracionView.jsx'
import UsersView from './views/pages/UsersView.jsx'
import ValoracionesPendientesView from './views/pages/ValoracionesPendientesView.jsx'
import ExpedientesView from './views/pages/ExpedientesView.jsx'
import PreRegistrationsView from './views/pages/PreRegistrationsView.jsx'
import WebsiteView from './views/pages/WebsiteView.jsx'
import WebsiteServicesView from './views/pages/WebsiteServicesView.jsx'
import SecretExchangeRegistrationsView from './views/pages/SecretExchangeRegistrationsView.jsx'
import PublicHome from './publicSite/PublicHome.jsx'
import PreRegistrationView from './publicSite/PreRegistrationView.jsx'
import PrivacyNoticeView from './publicSite/PrivacyNoticeView.jsx'
import SecretExchangeView from './publicSite/SecretExchangeView.jsx'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<PublicHome />} />
      <Route path="/intercambio-secreto" element={<SecretExchangeView />} />
      <Route path="/preregistro" element={<PreRegistrationView />} />
      <Route path="/aviso-privacidad" element={<PrivacyNoticeView />} />
      <Route path="/login" element={<LoginView />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<SystemLayout />}>
          <Route index element={<MenuView />} />
          <Route path="clientes" element={<ClientesView />} />
          <Route path="activos" element={<ActivosView />} />
          <Route path="pagina-web" element={<WebsiteView />} />
          <Route path="pagina-web/servicios" element={<WebsiteServicesView />} />
          <Route path="nueva-valoracion" element={<NuevaValoracionView />} />
          <Route path="nueva-valoracion/:valuationId" element={<NuevaValoracionView />} />
          <Route path="valoraciones-pendientes" element={<ValoracionesPendientesView />} />
          <Route path="expedientes" element={<ExpedientesView />} />
          <Route path="expedientes/:valuationId" element={<ExpedientesView />} />
          <Route path="preregistros" element={<PreRegistrationsView />} />
          <Route path="intercambio" element={<SecretExchangeRegistrationsView />} />
          <Route
            path="usuarios"
            element={
              <AdminRoute>
                <UsersView />
              </AdminRoute>
            }
          />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/app" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
