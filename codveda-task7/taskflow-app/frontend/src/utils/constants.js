// User roles
export const USER_ROLES = {
  ADMIN: 'admin',
  PROJECT_MANAGER: 'project_manager',
  TEAM_MEMBER: 'team_member'
}

// Project statuses
export const PROJECT_STATUS = {
  PLANNING: 'planning',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  ON_HOLD: 'on_hold'
}

// Task statuses
export const TASK_STATUS = {
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  REVIEW: 'review',
  COMPLETED: 'completed'
}

// Task priorities
export const TASK_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent'
}

// Status colors
export const STATUS_COLORS = {
  [PROJECT_STATUS.PLANNING]: '#6B7280',
  [PROJECT_STATUS.ACTIVE]: '#3B82F6',
  [PROJECT_STATUS.COMPLETED]: '#10B981',
  [PROJECT_STATUS.ON_HOLD]: '#F59E0B',
  [TASK_STATUS.TODO]: '#6B7280',
  [TASK_STATUS.IN_PROGRESS]: '#3B82F6',
  [TASK_STATUS.REVIEW]: '#8B5CF6',
  [TASK_STATUS.COMPLETED]: '#10B981'
}

// Priority colors
export const PRIORITY_COLORS = {
  [TASK_PRIORITY.LOW]: '#10B981',
  [TASK_PRIORITY.MEDIUM]: '#F59E0B',
  [TASK_PRIORITY.HIGH]: '#EF4444',
  [TASK_PRIORITY.URGENT]: '#DC2626'
}