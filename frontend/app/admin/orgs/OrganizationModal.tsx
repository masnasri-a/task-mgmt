'use client';

import React, { useState, useEffect } from 'react';
import { Trash2, Building, User } from 'lucide-react';
import { Organization, OrganizationCreateRequest, OrganizationUpdateRequest, User as UserType } from '@/lib/types';
import Modal from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import ConfirmModal from '@/components/ui/ConfirmModal';

interface OrganizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'create' | 'edit' | 'view';
  organization?: Organization;
  onSubmit: (data: OrganizationCreateRequest | OrganizationUpdateRequest) => void;
  onDelete: (organizationId: number) => void;
  users: UserType[];
}

const OrganizationModal: React.FC<OrganizationModalProps> = ({
  isOpen,
  onClose,
  mode,
  organization,
  onSubmit,
  onDelete,
  users
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    owner_id: 0,
    is_active: true
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (organization && (mode === 'edit' || mode === 'view')) {
      setFormData({
        name: organization.name,
        description: organization.description,
        owner_id: organization.owner_id,
        is_active: organization.is_active
      });
    } else if (mode === 'create') {
      setFormData({
        name: '',
        description: '',
        owner_id: users.length > 0 ? users[0].id : 0,
        is_active: true
      });
    }
    setErrors({});
  }, [organization, mode, isOpen, users]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Organization name is required';
    }

    if (!formData.owner_id) {
      newErrors.owner_id = 'Owner is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const submitData = mode === 'create' 
        ? { name: formData.name, description: formData.description, owner_id: formData.owner_id }
        : { name: formData.name, description: formData.description, is_active: formData.is_active };
      
      await onSubmit(submitData);
    } catch (error) {
      console.error('Error submitting organization:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!organization) return;
    
    setIsSubmitting(true);
    try {
      await onDelete(organization.id);
      setShowDeleteConfirm(false);
    } catch (error) {
      console.error('Error deleting organization:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getOwner = () => users.find(user => user.id === organization?.owner_id);

  const isReadOnly = mode === 'view';

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={
          mode === 'create' ? 'Create New Organization' :
          mode === 'edit' ? 'Edit Organization' :
          'Organization Details'
        }
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Organization Name */}
          <Input
            label="Organization Name"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            error={errors.name}
            disabled={isReadOnly}
            placeholder="Enter organization name..."
          />

          {/* Description */}
          <Textarea
            label="Description"
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            disabled={isReadOnly}
            placeholder="Enter organization description..."
            rows={4}
          />

          {/* Owner */}
          <Select
            label="Owner"
            value={formData.owner_id.toString()}
            onChange={(e) => handleInputChange('owner_id', parseInt(e.target.value))}
            error={errors.owner_id}
            disabled={isReadOnly || mode === 'edit'}
          >
            <option value="">Select an owner</option>
            {users.map(user => (
              <option key={user.id} value={user.id.toString()}>
                {user.name} ({user.email})
              </option>
            ))}
          </Select>

          {/* Active Status (Edit Mode) */}
          {mode === 'edit' && (
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="is_active"
                checked={formData.is_active}
                onChange={(e) => handleInputChange('is_active', e.target.checked)}
                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
                Organization is active
              </label>
            </div>
          )}

          {/* Organization Information (View Mode) */}
          {mode === 'view' && organization && (
            <div className="border-t pt-4 space-y-4">
              <h4 className="font-medium text-gray-900">Organization Information</h4>
              
              {/* Organization Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-gray-900">
                    {organization.projects?.length || 0}
                  </div>
                  <div className="text-sm text-gray-600">Total Projects</div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center">
                    <div className={`w-3 h-3 rounded-full mr-2 ${
                      organization.is_active ? 'bg-green-500' : 'bg-red-500'
                    }`} />
                    <div className="text-sm font-medium text-gray-900">
                      {organization.is_active ? 'Active' : 'Inactive'}
                    </div>
                  </div>
                  <div className="text-sm text-gray-600">Status</div>
                </div>
              </div>

              {/* Projects List */}
              {organization.projects && organization.projects.length > 0 && (
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Projects</h5>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {organization.projects.map(project => (
                      <div key={project.id} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                        <span className="text-sm text-gray-900">{project.name}</span>
                        <span className="text-xs text-gray-500">
                          {project.tasks?.length || 0} tasks
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Meta Information */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Owner:</span>
                  <span className="ml-2 text-gray-600">{getOwner()?.name}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Owner Email:</span>
                  <span className="ml-2 text-gray-600">{getOwner()?.email}</span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Created:</span>
                  <span className="ml-2 text-gray-600">
                    {new Date(organization.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Updated:</span>
                  <span className="ml-2 text-gray-600">
                    {new Date(organization.updated_at).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Organization ID:</span>
                  <span className="ml-2 text-gray-600">#{organization.id}</span>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div>
              {mode === 'edit' && organization && (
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
                  {isSubmitting ? 'Saving...' : mode === 'create' ? 'Create Organization' : 'Update Organization'}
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
        title="Delete Organization"
        message={`Are you sure you want to delete "${organization?.name}"? This action will also delete all associated projects and tasks and cannot be undone.`}
        confirmText="Delete"
        type="danger"
        isLoading={isSubmitting}
      />
    </>
  );
};

export default OrganizationModal;