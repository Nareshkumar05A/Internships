import React, { useState, useEffect } from 'react'
import { projectService } from '../services/projectService'
import ProjectList from '../components/projects/ProjectList'
import ProjectForm from '../components/projects/ProjectForm'
import LoadingSpinner from '../components/common/LoadingSpinner'
import Modal from '../components/common/Modal'

const Projects = () => {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingProject, setEditingProject] = useState(null)

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      setLoading(true)
      const response = await projectService.getProjects()
      setProjects(response.data)
    } catch (error) {
      console.error('Error fetching projects:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateProject = async (projectData) => {
    try {
      const response = await projectService.createProject(projectData)
      if (response.success) {
        setShowModal(false)
        fetchProjects() // Refresh the list
      }
    } catch (error) {
      console.error('Error creating project:', error)
    }
  }

  const handleUpdateProject = async (id, projectData) => {
    try {
      const response = await projectService.updateProject(id, projectData)
      if (response.success) {
        setEditingProject(null)
        fetchProjects() // Refresh the list
      }
    } catch (error) {
      console.error('Error updating project:', error)
    }
  }

  const handleDeleteProject = async (id) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        const response = await projectService.deleteProject(id)
        if (response.success) {
          fetchProjects() // Refresh the list
        }
      } catch (error) {
        console.error('Error deleting project:', error)
      }
    }
  }

  const openEditModal = (project) => {
    setEditingProject(project)
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingProject(null)
  }

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <div className="projects-page">
      <div className="page-header">
        <h1>Projects</h1>
        <button 
          className="btn btn-primary"
          onClick={() => setShowModal(true)}
        >
          Create Project
        </button>
      </div>

      <ProjectList
        projects={projects}
        onEdit={openEditModal}
        onDelete={handleDeleteProject}
      />

      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editingProject ? 'Edit Project' : 'Create Project'}
      >
        <ProjectForm
          project={editingProject}
          onSubmit={editingProject ? 
            (data) => handleUpdateProject(editingProject._id, data) : 
            handleCreateProject
          }
          onCancel={closeModal}
        />
      </Modal>
    </div>
  )
}

export default Projects