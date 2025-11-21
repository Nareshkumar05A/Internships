import React from 'react'
import { capitalize, formatDate, truncateText } from '../../utils/helpers'

const ProjectList = ({ projects, onEdit, onDelete }) => {
  if (projects.length === 0) {
    return (
      <div className="empty-state">
        <h3>No projects found</h3>
        <p>Create your first project to get started!</p>
      </div>
    )
  }

  return (
    <div className="project-list">
      {projects.map(project => (
        <div key={project._id} className="project-card">
          <div className="project-header">
            <h3>{project.title}</h3>
            <div className="project-actions">
              <button 
                className="btn btn-sm btn-outline"
                onClick={() => onEdit(project)}
              >
                Edit
              </button>
              <button 
                className="btn btn-sm btn-danger"
                onClick={() => onDelete(project._id)}
              >
                Delete
              </button>
            </div>
          </div>
          
          <p className="project-description">
            {truncateText(project.description, 100)}
          </p>
          
          <div className="project-meta">
            <span className={`status-badge status-${project.status}`}>
              {capitalize(project.status)}
            </span>
            <span className="project-date">
              Created: {formatDate(project.createdAt)}
            </span>
          </div>
          
          <div className="project-team">
            <strong>Manager:</strong> {project.manager?.name}
            {project.members && project.members.length > 0 && (
              <span> • {project.members.length} members</span>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

export default ProjectList