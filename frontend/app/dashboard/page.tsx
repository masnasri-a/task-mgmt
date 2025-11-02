"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, Filter, MoreHorizontal } from 'lucide-react';
import { Sidebar } from '@/components/sidebar/Sidebar';
import { Button } from '@/components/ui/Button';
import { TaskBoard } from '@/components/task/TaskBoard';
import { useAuthStore, useTaskStore } from '@/lib/store';
import { getRoleFromToken, isTokenExpired } from '@/lib/auth';
import api from '@/lib/api';

export default function DashboardPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { tasks, setTasks } = useTaskStore();

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    
    if (!token || isTokenExpired(token)) {
      logout();
      router.push('/login');
      return;
    }

    // Fetch tasks
    const fetchTasks = async () => {
      try {
        const response = await api.get('/tasks');
        setTasks(response.data);
        
        // Also fetch users and projects for the TaskBoard
        const [usersResponse, projectsResponse] = await Promise.all([
          api.get('/users'),
          api.get('/projects')
        ]);
        
        setUsers(usersResponse.data);
        console.log("projectsResponse.data : ", projectsResponse.data.data);
        
        setProjects(projectsResponse.data.data);
      } catch (error) {
        console.error('Failed to fetch data:', error);
        // Set mock data if API fails
        setTasks([]);
        setUsers([]);
        setProjects([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTasks();
  }, [router, logout, setTasks]);

  if (isLoading) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-text-primary">Tasks</h1>
              
              {/* View Toggle */}
              <div className="flex items-center bg-gray-100 rounded-lg p-1">
                <button className="px-3 py-1.5 text-sm font-medium bg-white text-gray-900 rounded-md shadow-sm">
                  Kanban
                </button>
                <button className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-900">
                  List View
                </button>
                <button className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-900">
                  Table
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent w-64"
                />
              </div>

              {/* Filter */}
              <Button variant="secondary" icon={Filter}>
                Filter
              </Button>

              {/* Create Task */}
              <Button icon={Plus}>
                Create Task
              </Button>

              {/* Team Members Avatars */}
              <div className="flex items-center -space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="w-8 h-8 bg-gray-300 rounded-full border-2 border-white flex items-center justify-center"
                  >
                    <span className="text-xs font-medium text-gray-600">
                      {String.fromCharCode(65 + i)}
                    </span>
                  </div>
                ))}
                <span className="text-sm text-gray-500 ml-3">42+</span>
                <button className="w-8 h-8 bg-gray-100 rounded-full border-2 border-white flex items-center justify-center ml-2 hover:bg-gray-200">
                  <Plus className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Task Board */}
        <main className="flex-1 overflow-hidden">
          <TaskBoard 
            tasks={tasks} 
            searchQuery={searchQuery} 
            users={users}
            projects={projects}
          />
        </main>
      </div>
    </div>
  );
}