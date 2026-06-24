/**
 * ARCHIVO PRINCIPAL: App.jsx
 * Actúa como el centro de control. Este archivo organiza todas las páginas 
 * y define las rutas de navegación. La aplicación queda envuelta en los contextos 
 * de Auth y Carrito para que la información del usuario esté siempre disponible.
 * El componente <ErrorBoundary> actúa como red de seguridad: captura cualquier 
 * error inesperado y muestra una pantalla amigable en lugar de una página en blanco.
 */
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { CarritoProvider } from './context/CarritoContext'
import ErrorBoundary from './components/ErrorBoundary'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import AdminLayout from './components/layout/AdminLayout'
import RutaAdmin from './components/admin/RutaAdmin'
import Catalogo from './pages/Catalogo'
import Registro from './pages/Registro'
import Login from './pages/Login'
import Perfil from './pages/Perfil'
import DetalleProducto from './pages/DetalleProducto'
import Checkout from './pages/Checkout'
import Carrito from './pages/Carrito'
import RecuperarPassword from './pages/RecuperarPassword'
import ActualizarPassword from './pages/ActualizarPassword'
import PagoResultado from './pages/PagoResultado'
import SobreNosotros from './pages/Sobre_nosotros'
import PreguntasFrecuentes from './pages/PreguntasFrecuentes'
// Admin pages
import Dashboard from './pages/admin/Dashboard'
import Productos from './pages/admin/Productos'
import Pedidos from './pages/admin/Pedidos'
import Usuarios from './pages/admin/Usuarios'
import Promociones from './pages/admin/Promociones'
import Reportes from './pages/admin/Reportes'
import './App.css'

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CarritoProvider>
          <BrowserRouter>
            <Routes>
              {/**
             * BLOQUE: Rutas para Clientes
             * Esta sección agrupa las páginas que incluyen Navbar y Footer. 
             * Representa la parte de la tienda que ve cualquier visitante.
             */}
              <Route path="/*" element={
                <div className="min-h-screen flex flex-col bg-surface">
                  <Navbar />
                  <main className="flex-1">
                    <Routes>
                      <Route path="/" element={<Catalogo />} />
                      <Route path="/catalogo" element={<Catalogo />} />
                      <Route path="/registro" element={<Registro />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/perfil" element={<Perfil />} />
                      <Route path="/producto/:id" element={<DetalleProducto />} />
                      <Route path="/carrito" element={<Carrito />} />
                      <Route path="/checkout" element={<Checkout />} />
                      <Route path="/recuperar-password" element={<RecuperarPassword />} />
                      <Route path="/actualizar-password" element={<ActualizarPassword />} />
                      <Route path="/pago-resultado" element={<PagoResultado />} />
                      <Route path="/sobre-nosotros" element={<SobreNosotros />} />
                      <Route path="/preguntas-frecuentes" element={<PreguntasFrecuentes />} />
                    </Routes>
                  </main>
                  <Footer />
                </div>
              } />

              {/**
             * BLOQUE: Panel Administrativo
             * Contiene las herramientas de gestión exclusivas. 
             * El componente <RutaAdmin> bloquea el acceso a cualquier persona 
             * que no tenga los permisos necesarios.
             */}
              <Route path="/admin" element={
                <RutaAdmin>
                  <AdminLayout><Dashboard /></AdminLayout>
                </RutaAdmin>
              } />
              <Route path="/admin/productos" element={
                <RutaAdmin>
                  <AdminLayout><Productos /></AdminLayout>
                </RutaAdmin>
              } />
              <Route path="/admin/pedidos" element={
                <RutaAdmin>
                  <AdminLayout><Pedidos /></AdminLayout>
                </RutaAdmin>
              } />
              <Route path="/admin/usuarios" element={
                <RutaAdmin>
                  <AdminLayout><Usuarios /></AdminLayout>
                </RutaAdmin>
              } />
              <Route path="/admin/promociones" element={
                <RutaAdmin>
                  <AdminLayout><Promociones /></AdminLayout>
                </RutaAdmin>
              } />
              <Route path="/admin/reportes" element={
                <RutaAdmin>
                  <AdminLayout><Reportes /></AdminLayout>
                </RutaAdmin>
              } />
            </Routes>
          </BrowserRouter>
        </CarritoProvider>
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App
