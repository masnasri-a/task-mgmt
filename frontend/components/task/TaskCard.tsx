'use client';

import React from 'react';
import { Calendar, MessageSquare, User, MoreHorizontal, Edit, Eye } from 'lucide-react';
import { Task, Project, User as UserType } from '@/lib/types';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onView: (task: Task) => void;
  users: UserType[];
  projects: Project[];
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit, onView, users, projects }) => {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500';
      case 'medium': return 'border-l-yellow-500';
      case 'low': return 'border-l-green-500';
      default: return 'border-l-gray-300';
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAssignee = () => {
    return users.find(user => user.id === task.assignee_id);
  };

  const getProject = () => {
    console.log("projects : ", projects);
    
    return projects.find(project => project.id === task.project_id);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { text: `${Math.abs(diffDays)} days ago`, color: 'text-red-500' };
    } else if (diffDays === 0) {
      return { text: 'Today', color: 'text-orange-500' };
    } else if (diffDays === 1) {
      return { text: 'Tomorrow', color: 'text-blue-500' };
    } else {
      return { text: `${diffDays} days`, color: 'text-gray-500' };
    }
  };

  const assignee = getAssignee();
  const project = getProject();
  const dueDateInfo = task.due_date ? formatDate(task.due_date) : null;

  return (
    <div
      className={`bg-white rounded-lg p-4 shadow-sm border-l-4 ${getPriorityColor(task.priority)} 
        hover:shadow-md transition-all duration-200 cursor-pointer group
      `}
      onClick={() => onView(task)}
    >
      {/* Task Header */}
      <div className="flex items-start justify-between mb-3">
        <h4 className="font-medium text-gray-900 line-clamp-2 text-sm leading-5">
          {task.title}
        </h4>
        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            className="text-gray-400 hover:text-blue-600 p-1 rounded"
            title="Edit task"
          >
            <Edit className="w-3 h-3" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onView(task);
            }}
            className="text-gray-400 hover:text-green-600 p-1 rounded"
            title="View task"
          >
            <Eye className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Task Description */}
      {task.description && (
        <p className="text-xs text-gray-600 mb-3 line-clamp-2 leading-4">
          {task.description}
        </p>
      )}

      {/* Priority Badge */}
      <div className="flex items-center mb-3">
        <span className={`px-2 py-1 text-xs rounded-full font-medium ${getPriorityBadgeColor(task.priority)}`}>
          {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
        </span>
        {project && (
          <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
            {project.name}
          </span>
        )}
      </div>

      {/* Task Meta */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-2">
          {/* Due Date */}
          {dueDateInfo && (
            <div className={`flex items-center ${dueDateInfo.color}`}>
              <Calendar className="w-3 h-3 mr-1" />
              <span>{dueDateInfo.text}</span>
            </div>
          )}
          
          {/* Comments Count - placeholder */}
          <div className="flex items-center text-gray-400">
            <MessageSquare className="w-3 h-3 mr-1" />
            <span>0</span>
          </div>
        </div>

        {/* Assignee Avatar */}
        <div className="flex items-center">
          {assignee ? (
            <div className="w-6 h-6 bg-indigo-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
              {assignee.name.charAt(0).toUpperCase()}
            </div>
          ) : (
            <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
              <User className="w-3 h-3 text-gray-600" />
            </div>
          )}
        </div>
      </div>

      {/* Progress indicator for status */}
      <div className="mt-3 h-1 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className={`h-full transition-all duration-300 ${
            task.status === 'todo' ? 'w-0 bg-gray-400' :
            task.status === 'in_progress' ? 'w-1/2 bg-blue-500' :
            task.status === 'review' ? 'w-3/4 bg-yellow-500' :
            'w-full bg-green-500'
          }`}
        />
      </div>
    </div>
  );
};

export default TaskCard;