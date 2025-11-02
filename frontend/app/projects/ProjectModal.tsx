'use client';

import React, { useState, useEffect } from 'react';
import { Trash2, Building, FileText } from 'lucide-react';
import { Project, ProjectCreateRequest, ProjectUpdateRequest, Organization } from '@/lib/types';
import Modal from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import ConfirmModal from '@/components/ui/ConfirmModal';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'create' | 'edit' | 'view';
  project?: Project;
  onSubmit: (data: ProjectCreateRequest | ProjectUpdateRequest) => void;
  onDelete: (projectId: number) => void;
  organizations: Organization[];
}

const ProjectModal: React.FC<ProjectModalProps> = ({
  isOpen,
  onClose,
  mode,
  project,
  onSubmit,
  onDelete,
  organizations
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    org_id: 0
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (project && (mode === 'edit' || mode === 'view')) {
      setFormData({
        name: project.name,
        description: project.description,
        org_id: project.org_id
      });
    } else if (mode === 'create') {
      setFormData({
        name: '',
        description: '',
        org_id: organizations.length > 0 ? organizations[0].id : 0
      });
    }
    setErrors({});
  }, [project, mode, isOpen, organizations]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Project name is required';
    }

    if (!formData.org_id) {
      newErrors.org_id = 'Organization is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Error submitting project:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!project) return;
    
    setIsSubmitting(true);
    try {
      await onDelete(project.id);
      setShowDeleteConfirm(false);
    } catch (error) {
      console.error('Error deleting project:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getOrganization = () => organizations.find(org => org.id === project?.org_id);

  const isReadOnly = mode === 'view';

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={
          mode === 'create' ? 'Create New Project' :
          mode === 'edit' ? 'Edit Project' :
          'Project Details'
        }
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Project Name */}
          <Input
            label="Project Name"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            error={errors.name}
            disabled={isReadOnly}
            placeholder="Enter project name..."
          />

          {/* Organization */}
          <Select
            label="Organization"
            value={formData.org_id.toString()}
            onChange={(e) => handleInputChange('org_id', parseInt(e.target.value))}
            error={errors.org_id}
            disabled={isReadOnly}
          >
            <option value="">Select an organization</option>
            {organizations.map(org => (
              <option key={org.id} value={org.id.toString()}>
                {org.name}
              </option>
            ))}
          </Select>

          {/* Description */}
          <Textarea
            label="Description"
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            disabled={isReadOnly}
            placeholder="Enter project description..."
            rows={4}
          />

          {/* Project Information (View Mode) */}
          {mode === 'view' && project && (
            <div className="border-t pt-4 space-y-4">
              <h4 className="font-medium text-gray-900">Project Information</h4>
              
              {/* Project Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-gray-900">
                    {project.tasks?.length || 0}
                  </div>
                  <div className="text-sm text-gray-600">Total Tasks</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {project.tasks?.filter(task => task.status === 'done').length || 0}
                  </div>
                  <div className="text-sm text-gray-600">Completed Tasks</div>
                </div>
              </div>

              {/* Task Status Breakdown */}
              {project.tasks && project.tasks.length > 0 && (
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Task Status</h5>
                  <div className="space-y-2">
                    {[
                      { status: 'todo', label: 'To Do', color: 'bg-gray-500' },
                      { status: 'in_progress', label: 'In Progress', color: 'bg-blue-500' },
                      { status: 'review', label: 'Review', color: 'bg-yellow-500' },
                      { status: 'done', label: 'Done', color: 'bg-green-500' }
                    ].map(({ status, label, color }) => {
                      const count = project.tasks!.filter(task => task.status === status).length;
                      const percentage = (count / project.tasks!.length) * 100;
                      return (
                        <div key={status} className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className={`w-3 h-3 rounded-full mr-2 ${color}`} />
                            <span className="text-sm text-gray-700">{label}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="w-20 bg-gray-200 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${color}`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <span className="text-sm text-gray-600 w-8">{count}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Meta Information */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Created:</span>
                  <span className="ml-2 text-gray-600">
                    {new Date(project.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Updated:</span>
                  <span className="ml-2 text-gray-600">
                    {new Date(project.updated_at).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Project ID:</span>
                  <span className="ml-2 text-gray-600">#{project.id}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Organization:</span>
                  <span className="ml-2 text-gray-600">{getOrganization()?.name}</span>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div>
              {mode === 'edit' && project && (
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
                  {isSubmitting ? 'Saving...' : mode === 'create' ? 'Create Project' : 'Update Project'}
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
        title="Delete Project"
        message={`Are you sure you want to delete "${project?.name}"? This action will also delete all associated tasks and cannot be undone.`}
        confirmText="Delete"
        type="danger"
        isLoading={isSubmitting}
      />
    </>
  );
};

export default ProjectModal;