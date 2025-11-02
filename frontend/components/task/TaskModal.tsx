'use client';

import React, { useState, useEffect } from 'react';
import { X, Calendar, User, Flag, Folder, Trash2 } from 'lucide-react';
import { Task, TaskCreateRequest, TaskUpdateRequest, Project, User as UserType, TaskStatus, TaskPriority } from '@/lib/types';
import Modal from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import ConfirmModal from '@/components/ui/ConfirmModal';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'create' | 'edit' | 'view';
  task?: Task;
  onSubmit: (data: TaskCreateRequest | TaskUpdateRequest) => void;
  onDelete: (taskId: number) => void;
  projects: Project[];
  users: UserType[];
}

const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  mode,
  task,
  onSubmit,
  onDelete,
  projects,
  users
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    project_id: 0,
    status: 'todo' as TaskStatus,
    priority: 'medium' as TaskPriority,
    due_date: '',
    assignee_id: 0
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (task && (mode === 'edit' || mode === 'view')) {
      setFormData({
        title: task.title,
        description: task.description,
        project_id: task.project_id,
        status: task.status,
        priority: task.priority,
        due_date: task.due_date ? task.due_date.split('T')[0] : '',
        assignee_id: task.assignee_id || 0
      });
    } else if (mode === 'create') {
      setFormData({
        title: '',
        description: '',
        project_id: projects.length > 0 ? projects[0].id : 0,
        status: 'todo',
        priority: 'medium',
        due_date: '',
        assignee_id: 0
      });
    }
    setErrors({});
  }, [task, mode, isOpen, projects]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.project_id) {
      newErrors.project_id = 'Project is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const submitData = {
        ...formData,
        assignee_id: formData.assignee_id || undefined,
        due_date: formData.due_date || undefined
      };

      await onSubmit(submitData);
    } catch (error) {
      console.error('Error submitting task:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!task) return;
    
    setIsSubmitting(true);
    try {
      await onDelete(task.id);
      setShowDeleteConfirm(false);
    } catch (error) {
      console.error('Error deleting task:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getProject = () => projects.find(p => p.id === task?.project_id);
  const getAssignee = () => users.find(u => u.id === task?.assignee_id);
  const getCreator = () => users.find(u => u.id === task?.created_by);

  const isReadOnly = mode === 'view';

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={
          mode === 'create' ? 'Create New Task' :
          mode === 'edit' ? 'Edit Task' :
          'Task Details'
        }
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <Input
            label="Title"
            value={formData.title}
            onChange={(e) => handleInputChange('title', e.target.value)}
            error={errors.title}
            disabled={isReadOnly}
            placeholder="Enter task title..."
          />

          {/* Description */}
          <Textarea
            label="Description"
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            disabled={isReadOnly}
            placeholder="Enter task description..."
            rows={4}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Project */}
            <Select
              label="Project"
              value={formData.project_id.toString()}
              onChange={(e) => handleInputChange('project_id', parseInt(e.target.value))}
              error={errors.project_id}
              disabled={isReadOnly}
            >
              <option value="">Select a project</option>
              {projects.map(project => (
                <option key={project.id} value={project.id.toString()}>
                  {project.name}
                </option>
              ))}
            </Select>

            {/* Status */}
            <Select
              label="Status"
              value={formData.status}
              onChange={(e) => handleInputChange('status', e.target.value)}
              disabled={isReadOnly}
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="review">Review</option>
              <option value="done">Done</option>
            </Select>

            {/* Priority */}
            <Select
              label="Priority"
              value={formData.priority}
              onChange={(e) => handleInputChange('priority', e.target.value)}
              disabled={isReadOnly}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </Select>

            {/* Assignee */}
            <Select
              label="Assignee"
              value={formData.assignee_id.toString()}
              onChange={(e) => handleInputChange('assignee_id', parseInt(e.target.value) || 0)}
              disabled={isReadOnly}
            >
              <option value="0">Unassigned</option>
              {users.map(user => (
                <option key={user.id} value={user.id.toString()}>
                  {user.name}
                </option>
              ))}
            </Select>
          </div>

          {/* Due Date */}
          <Input
            label="Due Date"
            type="date"
            value={formData.due_date}
            onChange={(e) => handleInputChange('due_date', e.target.value)}
            disabled={isReadOnly}
          />

          {/* Task Meta Information (View Mode) */}
          {mode === 'view' && task && (
            <div className="border-t pt-4 space-y-3">
              <h4 className="font-medium text-gray-900">Task Information</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Created by:</span>
                  <span className="ml-2 text-gray-600">{getCreator()?.name || 'Unknown'}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Created at:</span>
                  <span className="ml-2 text-gray-600">
                    {new Date(task.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Updated at:</span>
                  <span className="ml-2 text-gray-600">
                    {new Date(task.updated_at).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Task ID:</span>
                  <span className="ml-2 text-gray-600">#{task.id}</span>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div>
              {mode === 'edit' && task && (
                <Button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="bg-red-600 hover:bg-red-700 text-white"
                  disabled={isSubmitting}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              )}
            </div>

            <div className="flex space-x-3">
              <Button
                type="button"
                onClick={onClose}
                variant="secondary"
                disabled={isSubmitting}
              >
                {mode === 'view' ? 'Close' : 'Cancel'}
              </Button>

              {!isReadOnly && (
                <Button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Saving...' : mode === 'create' ? 'Create Task' : 'Update Task'}
                </Button>
              )}
            </div>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Task"
        message={`Are you sure you want to delete "${task?.title}"? This action cannot be undone.`}
        confirmText="Delete"
        type="danger"
        isLoading={isSubmitting}
      />
    </>
  );
};

export default TaskModal;