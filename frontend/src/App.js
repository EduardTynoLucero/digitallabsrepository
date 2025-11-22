"use client"
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider, useAuth } from "./context/AuthContext"

// Páginas
import Login from "./pages/Login"
import Dashboard from "./pages/Dashboard"
import Incidencias from "./pages/Incidencias"
import CrearIncidencia from "./pages/CrearIncidencia"
import DetalleIncidencia from "./pages/DetalleIncidencia"
import Reportes from "./pages/Reportes"
import Layout from "./components/Layout"

// Ruta protegida
const RutaProtegida = ({ children }) => {
  const { usuario } = useAuth()
  return usuario ? children : <Navigate to="/login" />
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <RutaProtegida>
                <Layout />
              </RutaProtegida>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="incidencias" element={<Incidencias />} />
            <Route path="incidencias/nueva" element={<CrearIncidencia />} />
            <Route path="incidencias/:id" element={<DetalleIncidencia />} />
            <Route path="reportes" element={<Reportes />} />
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  )
}

export default App
