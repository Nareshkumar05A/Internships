import api from './api'

export const projectService = {
  // Get all projects
  async getProjects() {
    const response = await api.get('/projects')
    return response.data
  },

  // Get single project
  async getProject(id) {
    const response = await api.get(`/projects/${id}`)
    return response.data
  },

  // Create project
  async createProject(projectData) {
    const response = await api.post('/projects', projectData)
    return response.data
  },

  // Update project
  async updateProject(id, projectData) {
    const response = await api.put(`/projects/${id}`, projectData)
    return response.data
  },

  // Delete project
  async deleteProject(id) {
    const response = await api.delete(`/projects/${id}`)
    return response.data
  },

  // Get project statistics
  async getProjectStats(id) {
    const response = await api.get(`/projects/${id}/stats`)
    return response.data
  }
}