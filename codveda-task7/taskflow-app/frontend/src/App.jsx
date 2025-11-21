import React from 'react'

function App() {
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      textAlign: 'center'
    }}>
      <div>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎉 TaskFlow</h1>
        <p style={{ fontSize: '1.2rem', marginBottom: '2rem' }}>Project Management App</p>
        <div style={{ 
          background: 'rgba(255,255,255,0.1)', 
          padding: '2rem', 
          borderRadius: '10px',
          backdropFilter: 'blur(10px)'
        }}>
          <p style={{ marginBottom: '1rem' }}>✅ Frontend is working!</p>
          <p style={{ marginBottom: '1rem' }}>✅ Backend connection: <a 
            href="http://localhost:5000/api/health" 
            target="_blank" 
            style={{ color: 'white', textDecoration: 'underline' }}
          >Check here</a></p>
          <button 
            onClick={() => alert('TaskFlow is ready!')}
            style={{
              padding: '10px 20px',
              background: 'white',
              color: '#667eea',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '1rem'
            }}
          >
            Test Button
          </button>
        </div>
      </div>
    </div>
  )
}

export default App