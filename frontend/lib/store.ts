import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Task } from '@/lib/types';

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
}

interface TaskState {
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: number, updates: Partial<Task>) => void;
  removeTask: (id: number) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      setAuth: (user, token) => set({ user, token }),
      logout: () => set({ user: null, token: null }),
    }),
    {
      name: 'auth-storage',
    }
  )
);

export const useTaskStore = create<TaskState>((set) => ({
  tasks: [
    {
      id: 1,
      title: 'Setup Database Schema',
      description: 'Create the initial database schema for the task management system',
      project_id: 1,
      status: 'todo',
      priority: 'high',
      due_date: '2024-01-20T00:00:00Z',
      assignee_id: 1,
      created_by: 1,
      created_at: '2024-01-10T00:00:00Z',
      updated_at: '2024-01-10T00:00:00Z'
    },
    {
      id: 2,
      title: 'Implement Authentication',
      description: 'Build user authentication system with JWT tokens',
      project_id: 1,
      status: 'in_progress',
      priority: 'high',
      due_date: '2024-01-25T00:00:00Z',
      assignee_id: 1,
      created_by: 1,
      created_at: '2024-01-10T00:00:00Z',
      updated_at: '2024-01-12T00:00:00Z'
    },
    {
      id: 3,
      title: 'Design Task Board UI',
      description: 'Create wireframes and mockups for the task board interface',
      project_id: 1,
      status: 'review',
      priority: 'medium',
      due_date: '2024-01-18T00:00:00Z',
      assignee_id: 1,
      created_by: 1,
      created_at: '2024-01-10T00:00:00Z',
      updated_at: '2024-01-15T00:00:00Z'
    },
    {
      id: 4,
      title: 'Write Documentation',
      description: 'Create comprehensive API documentation',
      project_id: 1,
      status: 'done',
      priority: 'low',
      due_date: '2024-01-15T00:00:00Z',
      assignee_id: 1,
      created_by: 1,
      created_at: '2024-01-10T00:00:00Z',
      updated_at: '2024-01-14T00:00:00Z'
    }
  ],
  setTasks: (tasks) => set({ tasks }),
  addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
  updateTask: (id, updates) =>
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id ? { ...task, ...updates } : task
      ),
    })),
  removeTask: (id) =>
    set((state) => ({
      tasks: state.tasks.filter((task) => task.id !== id),
    })),
}));