'use client';

import React, { useState } from 'react';
import { TaskBoard } from '@/components/task/TaskBoard';
import { useTaskStore } from '@/lib/store';
import type { Task, User, Project } from '@/lib/types';
import { Sidebar } from '@/components/sidebar/Sidebar';

export default function TasksPage() {
  const { tasks } = useTaskStore();
  const [searchQuery, setSearchQuery] = useState('');

  // Mock users and projects data - in a real app, these would come from their respective stores
  const mockUsers: User[] = [
    {
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
      role: 'member',
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];

  const mockProjects: Project[] = [
    {
      id: 1,
      name: 'Sample Project',
      description: 'A sample project',
      org_id: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];

  return (

          <div className="flex h-screen bg-background">
            <Sidebar />
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Task Board</h1>
          <div className="flex gap-4">
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <TaskBoard 
          tasks={tasks}
          users={mockUsers}
          projects={mockProjects}
          searchQuery={searchQuery}
        />
      </div>
    </div>
  );
}