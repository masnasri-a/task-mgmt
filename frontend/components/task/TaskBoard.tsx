"use client";

import { useState, useCallback, useEffect } from 'react';
import TaskCard from '@/components/task/TaskCard';
import { Task, User, Project } from '@/lib/types';

interface TaskBoardProps {
  tasks: Task[];
  searchQuery: string;
  users?: User[];
  projects?: Project[];
  onTaskStatusUpdate?: (taskId: number, newStatus: 'todo' | 'in_progress' | 'review' | 'done') => void;
}

export const TaskBoard = ({ 
  tasks, 
  searchQuery, 
  users = [], 
  projects = [], 
  onTaskStatusUpdate 
}: TaskBoardProps) => {
  const [localTasks, setLocalTasks] = useState<Task[]>(tasks);
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

  // Update local tasks when props change
  useEffect(() => {
    setLocalTasks(tasks);
  }, [tasks]);

  // Filter tasks based on search query
  const filteredTasks = localTasks.filter(task =>
    task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    task.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group tasks by status
  const tasksByStatus = {
    todo: filteredTasks.filter(task => task.status === 'todo'),
    in_progress: filteredTasks.filter(task => task.status === 'in_progress'),
    review: filteredTasks.filter(task => task.status === 'review'),
    done: filteredTasks.filter(task => task.status === 'done'),
  };

  const columns = [
    { id: 'todo', title: 'To Do', count: tasksByStatus.todo.length, color: 'bg-gray-100' },
    { id: 'in_progress', title: 'In Progress', count: tasksByStatus.in_progress.length, color: 'bg-yellow-100' },
    { id: 'review', title: 'In Review', count: tasksByStatus.review.length, color: 'bg-red-100' },
    { id: 'done', title: 'Done', count: tasksByStatus.done.length, color: 'bg-green-100' },
  ];

  // Handle task actions
  const handleEditTask = (task: Task) => {
    console.log('Edit task:', task);
    // TODO: Implement edit task functionality
  };

  const handleViewTask = (task: Task) => {
    console.log('View task:', task);
    // TODO: Implement view task functionality
  };

  const handleDragStart = useCallback((task: Task) => {
    setDraggedTask(task);
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedTask(null);
    setDragOverColumn(null);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleDragEnter = useCallback((columnId: string) => {
    setDragOverColumn(columnId);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    // Only clear drag over if we're leaving the column entirely
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDragOverColumn(null);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, newStatus: 'todo' | 'in_progress' | 'review' | 'done') => {
    e.preventDefault();
    setDragOverColumn(null);
    
    if (draggedTask && draggedTask.status !== newStatus) {
      // Update task status locally for immediate UI feedback
      setLocalTasks(prevTasks => 
        prevTasks.map(task => 
          task.id === draggedTask.id 
            ? { ...task, status: newStatus }
            : task
        )
      );

      // Call the callback to update on server if provided
      if (onTaskStatusUpdate) {
        onTaskStatusUpdate(draggedTask.id, newStatus);
      }

      console.log(`Moving task "${draggedTask.title}" from ${draggedTask.status} to ${newStatus}`);
    }
    
    setDraggedTask(null);
  }, [draggedTask, onTaskStatusUpdate]);

  return (
    <div className="flex-1 p-6 overflow-x-auto">
      <div className="flex space-x-6 min-w-max">
        {columns.map((column) => (
          <div
            key={column.id}
            className={`w-80 bg-gray-50 rounded-xl p-4 transition-colors ${
              dragOverColumn === column.id ? 'bg-blue-50 border-2 border-blue-300 border-dashed' : ''
            }`}
            onDragOver={handleDragOver}
            onDragEnter={() => handleDragEnter(column.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, column.id as 'todo' | 'in_progress' | 'review' | 'done')}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-2 ${
                  column.id === 'todo' ? 'bg-status-todo' :
                  column.id === 'in_progress' ? 'bg-status-inprogress' :
                  column.id === 'review' ? 'bg-status-review' :
                  'bg-status-done'
                }`} />
                <h3 className="font-semibold text-gray-900">{column.title}</h3>
                <span className="ml-2 px-2 py-1 bg-gray-200 text-gray-600 text-xs rounded-full">
                  {column.count}
                </span>
              </div>
              <button className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                </svg>
              </button>
            </div>

            {/* Tasks */}
            <div className="space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto">
              {/* Drop Zone Indicator */}
              {draggedTask && dragOverColumn === column.id && (
                <div className="w-full p-4 border-2 border-dashed border-blue-400 bg-blue-50 rounded-lg text-center text-blue-600 text-sm font-medium">
                  Drop task here to change status to "{column.title}"
                </div>
              )}
              
              {tasksByStatus[column.id as keyof typeof tasksByStatus].map((task) => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={() => handleDragStart(task)}
                  onDragEnd={handleDragEnd}
                  className={`transition-all duration-200 ${
                    draggedTask?.id === task.id ? 'opacity-50 scale-95' : 'opacity-100 scale-100'
                  }`}
                >
                  <TaskCard
                    task={task}
                    onEdit={handleEditTask}
                    onView={handleViewTask}
                    users={users}
                    projects={projects}
                  />
                </div>
              ))}
              
              {/* Show empty state when no tasks */}
              {tasksByStatus[column.id as keyof typeof tasksByStatus].length === 0 && !draggedTask && (
                <div className="w-full p-8 text-center text-gray-400 text-sm">
                  No tasks in {column.title.toLowerCase()}
                </div>
              )}
              
              {/* Add Task Button */}
              <button className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-gray-400 hover:text-gray-600 transition-colors">
                + Add a task
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};