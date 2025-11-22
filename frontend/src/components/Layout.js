"use client"

import { useState } from "react"
import { Outlet, Link, useLocation } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { FiHome, FiAlertCircle, FiBarChart2, FiMenu, FiX, FiLogOut, FiUser } from "react-icons/fi"
import "./Layout.css"

const Layout = () => {
  const { usuario, logout } = useAuth()
  const location = useLocation()
  const [menuAbierto, setMenuAbierto] = useState(false)

  const navegacion = [
    { path: "/", icon: FiHome, label: "Dashboard" },
    { path: "/incidencias", icon: FiAlertCircle, label: "Incidencias" },
  ]

  if (usuario?.rol === "supervisor" || usuario?.rol === "coordinador") {
    navegacion.push({ path: "/reportes", icon: FiBarChart2, label: "Reportes" })
  }

  const toggleMenu = () => setMenuAbierto(!menuAbierto)

  return (
    <div className="layout">
      <header className="header">
        <div className="header-content">
          <div className="header-left">
            <button className="menu-btn" onClick={toggleMenu}>
              {menuAbierto ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
            <h1 className="logo">DigitalLabs</h1>
          </div>

          <div className="header-right">
            <div className="usuario-info">
              <FiUser />
              <span className="usuario-nombre">{usuario?.nombre}</span>
              <span className="usuario-rol">{usuario?.rol}</span>
            </div>
            <button className="btn-logout" onClick={logout}>
              <FiLogOut />
              <span className="logout-text">Salir</span>
            </button>
          </div>
        </div>
      </header>

      <div className="layout-body">
        <aside className={`sidebar ${menuAbierto ? "sidebar-open" : ""}`}>
          <nav className="nav">
            {navegacion.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-link ${location.pathname === item.path ? "nav-link-active" : ""}`}
                onClick={() => setMenuAbierto(false)}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </aside>

        <main className="main-content">
          <Outlet />
        </main>
      </div>

      {menuAbierto && <div className="overlay" onClick={() => setMenuAbierto(false)} />}
    </div>
  )
}

export default Layout
