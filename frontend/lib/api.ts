import axios from 'axios';
import {
  User,
  Organization,
  Project,
  Task,
  Comment,
  UserCreateRequest,
  UserUpdateRequest,
  UserLoginRequest,
  OrganizationCreateRequest,
  OrganizationUpdateRequest,
  ProjectCreateRequest,
  ProjectUpdateRequest,
  TaskCreateRequest,
  TaskUpdateRequest,
  CommentCreateRequest,
  CommentUpdateRequest,
  AuthResponse,
  RefreshTokenRequest,
  ApiResponse,
  PaginationParams,
  TaskFilters
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (data: UserLoginRequest): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', data);
    return response.data.data!;
  },

  refreshToken: async (data: RefreshTokenRequest): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/refresh', data);
    return response.data.data!;
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get<ApiResponse<User>>('/users/me');
    return response.data.data!;
  }
};

// Users API
export const usersAPI = {
  getUsers: async (params?: PaginationParams): Promise<User[]> => {
    const response = await api.get<ApiResponse<User[]>>('/users', { params });
    return response.data.data!;
  },

  createUser: async (data: UserCreateRequest): Promise<User> => {
    const response = await api.post<ApiResponse<User>>('/users', data);
    return response.data.data!;
  },

  updateUser: async (id: number, data: UserUpdateRequest): Promise<User> => {
    const response = await api.put<ApiResponse<User>>(`/users/${id}`, data);
    return response.data.data!;
  },

  deleteUser: async (id: number): Promise<void> => {
    await api.delete(`/users/${id}`);
  }
};

// Organizations API
export const organizationsAPI = {
  getOrganizations: async (params?: PaginationParams): Promise<Organization[]> => {
    const response = await api.get<ApiResponse<Organization[]>>('/organizations', { params });
    return response.data.data!;
  },

  getOrganization: async (id: number): Promise<Organization> => {
    const response = await api.get<ApiResponse<Organization>>(`/organizations/${id}`);
    return response.data.data!;
  },

  createOrganization: async (data: OrganizationCreateRequest): Promise<Organization> => {
    const response = await api.post<ApiResponse<Organization>>('/organizations', data);
    return response.data.data!;
  },

  updateOrganization: async (id: number, data: OrganizationUpdateRequest): Promise<Organization> => {
    const response = await api.put<ApiResponse<Organization>>(`/organizations/${id}`, data);
    return response.data.data!;
  },

  deleteOrganization: async (id: number): Promise<void> => {
    await api.delete(`/organizations/${id}`);
  }
};

// Projects API
export const projectsAPI = {
  getProjects: async (params?: PaginationParams): Promise<Project[]> => {
    const response = await api.get<ApiResponse<Project[]>>('/projects', { params });
    return response.data.data!;
  },

  getProject: async (id: number): Promise<Project> => {
    const response = await api.get<ApiResponse<Project>>(`/projects/${id}`);
    return response.data.data!;
  },

  getProjectsByOrganization: async (orgId: number): Promise<Project[]> => {
    const response = await api.get<ApiResponse<Project[]>>(`/projects/organization/${orgId}`);
    return response.data.data!;
  },

  createProject: async (data: ProjectCreateRequest): Promise<Project> => {
    const response = await api.post<ApiResponse<Project>>('/projects', data);
    return response.data.data!;
  },

  updateProject: async (id: number, data: ProjectUpdateRequest): Promise<Project> => {
    const response = await api.put<ApiResponse<Project>>(`/projects/${id}`, data);
    return response.data.data!;
  },

  deleteProject: async (id: number): Promise<void> => {
    await api.delete(`/projects/${id}`);
  }
};

// Tasks API
export const tasksAPI = {
  getTasks: async (filters?: TaskFilters & PaginationParams): Promise<Task[]> => {
    const response = await api.get<ApiResponse<Task[]>>('/tasks', { params: filters });
    return response.data.data!;
  },

  getTask: async (id: number): Promise<Task> => {
    const response = await api.get<ApiResponse<Task>>(`/tasks/${id}`);
    return response.data.data!;
  },

  createTask: async (data: TaskCreateRequest): Promise<Task> => {
    const response = await api.post<ApiResponse<Task>>('/tasks', data);
    return response.data.data!;
  },

  updateTask: async (id: number, data: TaskUpdateRequest): Promise<Task> => {
    const response = await api.put<ApiResponse<Task>>(`/tasks/${id}`, data);
    return response.data.data!;
  },

  deleteTask: async (id: number): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  }
};

// Comments API (if you want to add comments functionality later)
export const commentsAPI = {
  getComments: async (taskId: number): Promise<Comment[]> => {
    const response = await api.get<ApiResponse<Comment[]>>(`/tasks/${taskId}/comments`);
    return response.data.data!;
  },

  createComment: async (data: CommentCreateRequest): Promise<Comment> => {
    const response = await api.post<ApiResponse<Comment>>('/comments', data);
    return response.data.data!;
  },

  updateComment: async (id: number, data: CommentUpdateRequest): Promise<Comment> => {
    const response = await api.put<ApiResponse<Comment>>(`/comments/${id}`, data);
    return response.data.data!;
  },

  deleteComment: async (id: number): Promise<void> => {
    await api.delete(`/comments/${id}`);
  }
};

export default api;