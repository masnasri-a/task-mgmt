// User types
export type UserRole = 'super_admin' | 'org_admin' | 'member' | 'viewer';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  owned_organizations?: Organization[];
  assigned_tasks?: Task[];
  created_tasks?: Task[];
}

export interface UserCreateRequest {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface UserUpdateRequest {
  name?: string;
  email?: string;
  role?: UserRole;
  is_active?: boolean;
}

export interface UserLoginRequest {
  email: string;
  password: string;
}

// Organization types
export interface Organization {
  id: number;
  name: string;
  description: string;
  owner_id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  owner?: User;
  projects?: Project[];
}

export interface OrganizationCreateRequest {
  name: string;
  description: string;
  owner_id: number;
}

export interface OrganizationUpdateRequest {
  name?: string;
  description?: string;
  is_active?: boolean;
}

// Project types
export interface Project {
  id: number;
  name: string;
  description: string;
  org_id: number;
  created_at: string;
  updated_at: string;
  organization?: Organization;
  tasks?: Task[];
}

export interface ProjectCreateRequest {
  name: string;
  description: string;
  org_id: number;
}

export interface ProjectUpdateRequest {
  name?: string;
  description?: string;
}

// Task types
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: number;
  title: string;
  description: string;
  project_id: number;
  status: TaskStatus;
  priority: TaskPriority;
  due_date?: string;
  assignee_id?: number;
  created_by: number;
  created_at: string;
  updated_at: string;
  project?: Project;
  assignee?: User;
  creator?: User;
  comments?: Comment[];
}

export interface TaskCreateRequest {
  title: string;
  description: string;
  project_id: number;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string;
  assignee_id?: number;
}

export interface TaskUpdateRequest {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string;
  assignee_id?: number;
}

// Comment types
export interface Comment {
  id: number;
  content: string;
  task_id: number;
  user_id: number;
  created_at: string;
  updated_at: string;
  user?: User;
  task?: Task;
}

export interface CommentCreateRequest {
  content: string;
  task_id: number;
}

export interface CommentUpdateRequest {
  content: string;
}

// API Response types
export interface ApiResponse<T> {
  status: 'success' | 'error';
  data?: T;
  message?: string;
  error?: string;
}

export interface ErrorResponse {
  error: string;
  message: string;
}

export interface SuccessResponse<T> {
  status: 'success';
  data: T;
}

// Auth types
export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

// Pagination types
export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

// Filter types
export interface TaskFilters {
  status?: TaskStatus[];
  priority?: TaskPriority[];
  assignee_id?: number[];
  project_id?: number[];
  created_by?: number[];
  due_date_from?: string;
  due_date_to?: string;
}

// Dashboard types
export interface DashboardStats {
  total_tasks: number;
  todo_tasks: number;
  in_progress_tasks: number;
  review_tasks: number;
  done_tasks: number;
  overdue_tasks: number;
  total_projects: number;
  total_users: number;
  total_organizations: number;
}

// Form types for UI components
export interface TaskFormData {
  title: string;
  description: string;
  project_id: number;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string;
  assignee_id: number | null;
}

export interface ProjectFormData {
  name: string;
  description: string;
  org_id: number;
}

export interface OrganizationFormData {
  name: string;
  description: string;
  owner_id: number;
}

export interface UserFormData {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

// Modal types
export type ModalMode = 'create' | 'edit' | 'view' | 'delete';

export interface ModalProps<T> {
  isOpen: boolean;
  onClose: () => void;
  mode: ModalMode;
  data?: T;
  onSubmit?: (data: T) => void;
  onDelete?: (id: number) => void;
}

// Table column types
export interface TableColumn<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
  width?: string;
}

// Kanban board types
export interface KanbanColumn {
  id: TaskStatus;
  title: string;
  tasks: Task[];
  color: string;
}

export interface DragResult {
  draggableId: string;
  type: string;
  source: {
    droppableId: string;
    index: number;
  };
  destination?: {
    droppableId: string;
    index: number;
  };
}