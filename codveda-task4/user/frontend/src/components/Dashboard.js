import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { protectedAPI } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout, isAdmin, isModerator } = useAuth();
  const [dashboardData, setDashboardData] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const requests = [
        protectedAPI.getUserData(),
        protectedAPI.getStats()
      ];

      // Add role-specific requests
      if (isModerator) {
        requests.push(protectedAPI.getModeratorData());
      }
      if (isAdmin) {
        requests.push(protectedAPI.getAdminData());
        requests.push(protectedAPI.getAllUsers());
      }

      const results = await Promise.allSettled(requests);

      const data = {
        user: results[0].status === 'fulfilled' ? results[0].value.data : null,
        stats: results[1].status === 'fulfilled' ? results[1].value.data : null,
        moderator: isModerator && results[2]?.status === 'fulfilled' ? results[2].value.data : null,
        admin: isAdmin && results[3]?.status === 'fulfilled' ? results[3].value.data : null,
        users: isAdmin && results[4]?.status === 'fulfilled' ? results[4].value.data : null
      };

      setDashboardData(data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner-large"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="user-welcome">
            <h1>Welcome back, {user?.username}! 👋</h1>
            <p className="user-role">
              <span className={`role-badge ${user?.role}`}>
                {user?.role}
              </span>
              • {user?.email}
            </p>
          </div>
          <div className="header-actions">
            <button onClick={handleLogout} className="btn btn-secondary">
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="dashboard-nav">
        <button
          className={`nav-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        
        {isModerator && (
          <button
            className={`nav-tab ${activeTab === 'moderator' ? 'active' : ''}`}
            onClick={() => setActiveTab('moderator')}
          >
            Moderator Panel
          </button>
        )}
        
        {isAdmin && (
          <>
            <button
              className={`nav-tab ${activeTab === 'admin' ? 'active' : ''}`}
              onClick={() => setActiveTab('admin')}
            >
              Admin Dashboard
            </button>
            <button
              className={`nav-tab ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              User Management
            </button>
          </>
        )}
      </nav>

      {/* Tab Content */}
      <div className="dashboard-content">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="tab-content">
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Account Status</h3>
                <div className="stat-value">Active</div>
                <p>Your account is in good standing</p>
              </div>
              
              <div className="stat-card">
                <h3>Member Since</h3>
                <div className="stat-value">
                  {formatDate(user?.createdAt).split(',')[0]}
                </div>
                <p>{formatDate(user?.createdAt)}</p>
              </div>
              
              <div className="stat-card">
                <h3>Last Login</h3>
                <div className="stat-value">
                  {user?.lastLogin ? formatDate(user.lastLogin) : 'First login'}
                </div>
                <p>Previous access time</p>
              </div>
              
              <div className="stat-card">
                <h3>System Status</h3>
                <div className="stat-value online">Online</div>
                <p>All systems operational</p>
              </div>
            </div>

            <div className="content-section">
              <h2>Your Access Level</h2>
              <div className="access-features">
                {user?.role === 'user' && (
                  <ul>
                    <li>✅ View personal profile and settings</li>
                    <li>✅ Access basic application features</li>
                    <li>✅ Update your account information</li>
                    <li>❌ No administrative privileges</li>
                  </ul>
                )}
                
                {user?.role === 'moderator' && (
                  <ul>
                    <li>✅ All User privileges</li>
                    <li>✅ Moderate user content and comments</li>
                    <li>✅ Access moderation tools</li>
                    <li>✅ View basic analytics</li>
                    <li>❌ No system administration</li>
                  </ul>
                )}
                
                {user?.role === 'admin' && (
                  <ul>
                    <li>✅ All Moderator privileges</li>
                    <li>✅ Full system administration</li>
                    <li>✅ Manage all user accounts</li>
                    <li>✅ System configuration</li>
                    <li>✅ Database management</li>
                  </ul>
                )}
              </div>
            </div>

            {dashboardData.stats && (
              <div className="content-section">
                <h2>System Statistics</h2>
                <div className="stats-grid">
                  <div className="stat-card">
                    <h3>Total Users</h3>
                    <div className="stat-value large">
                      {dashboardData.stats.totalUsers}
                    </div>
                  </div>
                  
                  {dashboardData.stats.authenticatedUser && (
                    <div className="stat-card">
                      <h3>Your Role</h3>
                      <div className="stat-value">
                        {dashboardData.stats.authenticatedUser.role}
                      </div>
                    </div>
                  )}
                  
                  {dashboardData.stats.detailedStats && (
                    <>
                      <div className="stat-card">
                        <h3>Admins</h3>
                        <div className="stat-value">
                          {dashboardData.stats.detailedStats.usersByRole.admin}
                        </div>
                      </div>
                      <div className="stat-card">
                        <h3>Moderators</h3>
                        <div className="stat-value">
                          {dashboardData.stats.detailedStats.usersByRole.moderator}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Moderator Tab */}
        {activeTab === 'moderator' && isModerator && (
          <div className="tab-content">
            <h2>Moderator Control Panel</h2>
            
            {dashboardData.moderator ? (
              <div className="moderator-panel">
                <div className="alert alert-info">
                  <strong>Moderator Access:</strong> You have special privileges to manage community content.
                </div>

                <div className="stats-grid">
                  <div className="stat-card warning">
                    <h3>Pending Reviews</h3>
                    <div className="stat-value">5</div>
                    <p>Content awaiting moderation</p>
                  </div>
                  
                  <div className="stat-card danger">
                    <h3>Active Reports</h3>
                    <div className="stat-value">12</div>
                    <p>User reports to investigate</p>
                  </div>
                  
                  <div className="stat-card success">
                    <h3>Resolved Today</h3>
                    <div className="stat-value">8</div>
                    <p>Issues handled</p>
                  </div>
                </div>

                <div className="content-section">
                  <h3>Quick Actions</h3>
                  <div className="action-buttons">
                    <button className="btn btn-primary">Review Queue</button>
                    <button className="btn btn-secondary">View Reports</button>
                    <button className="btn btn-outline">Analytics</button>
                  </div>
                </div>

                <div className="content-section">
                  <h3>Moderator Features</h3>
                  <div className="features-list">
                    {dashboardData.moderator.moderatorPanel.features.map((feature, index) => (
                      <div key={index} className="feature-item">
                        <span className="feature-icon">✅</span>
                        {feature}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="alert alert-error">
                Unable to load moderator data. Please try again.
              </div>
            )}
          </div>
        )}

        {/* Admin Tab */}
        {activeTab === 'admin' && isAdmin && (
          <div className="tab-content">
            <h2>Administration Dashboard</h2>
            
            {dashboardData.admin ? (
              <div className="admin-panel">
                <div className="alert alert-warning">
                  <strong>Administrator Access:</strong> You have full system control. Use with caution.
                </div>

                <div className="stats-grid">
                  <div className="stat-card admin">
                    <h3>Total Users</h3>
                    <div className="stat-value large">
                      {dashboardData.admin.adminPanel.stats.totalUsers}
                    </div>
                  </div>
                  
                  <div className="stat-card admin">
                    <h3>Administrators</h3>
                    <div className="stat-value">
                      {dashboardData.admin.adminPanel.stats.adminUsers}
                    </div>
                  </div>
                  
                  <div className="stat-card admin">
                    <h3>Moderators</h3>
                    <div className="stat-value">
                      {dashboardData.admin.adminPanel.stats.moderatorUsers}
                    </div>
                  </div>
                  
                  <div className="stat-card admin">
                    <h3>Regular Users</h3>
                    <div className="stat-value">
                      {dashboardData.admin.adminPanel.stats.totalUsers - 
                       dashboardData.admin.adminPanel.stats.adminUsers - 
                       dashboardData.admin.adminPanel.stats.moderatorUsers}
                    </div>
                  </div>
                </div>

                <div className="content-section">
                  <h3>System Information</h3>
                  <div className="system-info">
                    <div className="info-item">
                      <strong>Environment:</strong> {dashboardData.admin.adminPanel.systemInfo.environment}
                    </div>
                    <div className="info-item">
                      <strong>Version:</strong> {dashboardData.admin.adminPanel.systemInfo.version}
                    </div>
                    <div className="info-item">
                      <strong>Server Time:</strong> {formatDate(dashboardData.admin.adminPanel.systemInfo.serverTime)}
                    </div>
                  </div>
                </div>

                <div className="content-section">
                  <h3>Administrative Features</h3>
                  <div className="features-grid">
                    {dashboardData.admin.adminPanel.features.map((feature, index) => (
                      <div key={index} className="feature-card">
                        <div className="feature-icon">⚙️</div>
                        <div className="feature-text">{feature}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="content-section">
                  <h3>Recent User Registrations</h3>
                  <div className="recent-users">
                    {dashboardData.admin.adminPanel.recentUsers.map((recentUser, index) => (
                      <div key={index} className="user-card">
                        <div className="user-avatar">
                          {recentUser.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="user-details">
                          <strong>{recentUser.username}</strong>
                          <span className={`role-badge small ${recentUser.role}`}>
                            {recentUser.role}
                          </span>
                        </div>
                        <div className="user-date">
                          {formatDate(recentUser.createdAt)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="alert alert-error">
                Unable to load admin data. Please try again.
              </div>
            )}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && isAdmin && (
          <div className="tab-content">
            <h2>User Management</h2>
            
            {dashboardData.users ? (
              <div className="users-management">
                <div className="management-header">
                  <h3>All System Users</h3>
                  <div className="total-users">
                    Total: {dashboardData.users.pagination.total} users
                  </div>
                </div>

                <div className="users-table">
                  <div className="table-header">
                    <div className="col-user">User</div>
                    <div className="col-email">Email</div>
                    <div className="col-role">Role</div>
                    <div className="col-joined">Joined</div>
                    <div className="col-actions">Actions</div>
                  </div>

                  <div className="table-body">
                    {dashboardData.users.users.map((systemUser) => (
                      <div key={systemUser.id} className="table-row">
                        <div className="col-user">
                          <div className="user-avatar small">
                            {systemUser.username.charAt(0).toUpperCase()}
                          </div>
                          {systemUser.username}
                        </div>
                        <div className="col-email">{systemUser.email}</div>
                        <div className="col-role">
                          <span className={`role-badge small ${systemUser.role}`}>
                            {systemUser.role}
                          </span>
                        </div>
                        <div className="col-joined">
                          {formatDate(systemUser.createdAt)}
                        </div>
                        <div className="col-actions">
                          {systemUser.id !== user.id && (
                            <select 
                              className="role-select"
                              defaultValue={systemUser.role}
                              onChange={(e) => {
                                // In a real app, you would call an API to update the role
                                console.log(`Change user ${systemUser.id} role to:`, e.target.value);
                              }}
                            >
                              <option value="user">User</option>
                              <option value="moderator">Moderator</option>
                              <option value="admin">Admin</option>
                            </select>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pagination would go here in a real app */}
              </div>
            ) : (
              <div className="alert alert-error">
                Unable to load users data. Please try again.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;