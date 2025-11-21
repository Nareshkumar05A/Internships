import React from 'react'
import { useAuth } from '../hooks/useAuth'

const Dashboard = () => {
  const { user } = useAuth()

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Welcome back, {user?.name}!</h1>
        <p>Here's what's happening with your projects today.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon projects">📁</div>
          <div className="stat-info">
            <h3>0</h3>
            <p>Total Projects</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon tasks">✅</div>
          <div className="stat-info">
            <h3>0</h3>
            <p>Total Tasks</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon completed">🎯</div>
          <div className="stat-info">
            <h3>0</h3>
            <p>Completed Tasks</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon pending">⏳</div>
          <div className="stat-info">
            <h3>0</h3>
            <p>Pending Tasks</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-section">
          <h2>Getting Started</h2>
          <p>Welcome to TaskFlow! Start by creating your first project or exploring the features.</p>
          <div className="quick-actions">
            <button className="btn btn-primary">Create Project</button>
            <button className="btn btn-secondary">View Tasks</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard