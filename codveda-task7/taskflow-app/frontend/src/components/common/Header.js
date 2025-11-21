import React from 'react'
import { useAuth } from '../../hooks/useAuth'

const Header = () => {
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
  }

  return (
    <header className="header">
      <div className="header-left">
        <h1 className="logo">TaskFlow</h1>
      </div>
      
      <div className="header-right">
        <div className="user-info">
          <span className="user-name">Hello, {user?.name}</span>
          <span className="user-role">{user?.role}</span>
        </div>
        <button 
          className="btn btn-secondary btn-sm"
          onClick={handleLogout}
        >
          Logout
        </button>
      </div>
    </header>
  )
}

export default Header