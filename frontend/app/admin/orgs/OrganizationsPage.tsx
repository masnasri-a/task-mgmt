'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Eye, Trash2, Building, Users, Calendar } from 'lucide-react';
import { Organization, User } from '@/lib/types';
import { organizationsAPI, usersAPI } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Toast } from '@/components/ui/Toast';
import OrganizationModal from './OrganizationModal';

const OrganizationsPage: React.FC = () => {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);
  const [selectedOrganization, setSelectedOrganization] = useState<Organization | undefined>();
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [organizationsData, usersData] = await Promise.all([
        organizationsAPI.getOrganizations(),
        usersAPI.getUsers()
      ]);
      setOrganizations(organizationsData);
      setUsers(usersData);
    } catch (error) {
      console.error('Error fetching data:', error);
      showToast('Failed to fetch data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const filteredOrganizations = organizations.filter(org => {
    const matchesSearch = org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         org.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  const handleCreateOrganization = () => {
    setSelectedOrganization(undefined);
    setModalMode('create');
    setIsOrgModalOpen(true);
  };

  const handleEditOrganization = (organization: Organization) => {
    setSelectedOrganization(organization);
    setModalMode('edit');
    setIsOrgModalOpen(true);
  };

  const handleViewOrganization = (organization: Organization) => {
    setSelectedOrganization(organization);
    setModalMode('view');
    setIsOrgModalOpen(true);
  };

  const handleOrganizationSubmit = async (orgData: any) => {
    try {
      if (modalMode === 'create') {
        const newOrganization = await organizationsAPI.createOrganization(orgData);
        setOrganizations(prev => [...prev, newOrganization]);
        showToast('Organization created successfully', 'success');
      } else if (modalMode === 'edit' && selectedOrganization) {
        const updatedOrganization = await organizationsAPI.updateOrganization(selectedOrganization.id, orgData);
        setOrganizations(prev => prev.map(org => 
          org.id === selectedOrganization.id ? updatedOrganization : org
        ));
        showToast('Organization updated successfully', 'success');
      }
      setIsOrgModalOpen(false);
    } catch (error) {
      console.error('Error saving organization:', error);
      showToast('Failed to save organization', 'error');
    }
  };

  const handleDeleteOrganization = async (organizationId: number) => {
    try {
      await organizationsAPI.deleteOrganization(organizationId);
      setOrganizations(prev => prev.filter(org => org.id !== organizationId));
      showToast('Organization deleted successfully', 'success');
      setIsOrgModalOpen(false);
    } catch (error) {
      console.error('Error deleting organization:', error);
      showToast('Failed to delete organization', 'error');
    }
  };

  const getOwner = (ownerId: number) => {
    return users.find(user => user.id === ownerId);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col space-y-4 mb-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Organizations</h1>
          <Button
            onClick={handleCreateOrganization}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Organization
          </Button>
        </div>

        {/* Search */}
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-64 relative">
            <Input
              placeholder="Search organizations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>
        </div>
      </div>

      {/* Organizations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredOrganizations.map(organization => {
          const owner = getOwner(organization.owner_id);
          return (
            <div
              key={organization.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200 cursor-pointer group"
              onClick={() => handleViewOrganization(organization)}
            >
              <div className="p-6">
                {/* Organization Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mr-4">
                      <Building className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
                        {organization.name}
                      </h3>
                      <div className="flex items-center mt-1">
                        <div className={`w-2 h-2 rounded-full mr-2 ${
                          organization.is_active ? 'bg-green-500' : 'bg-gray-400'
                        }`} />
                        <span className="text-sm text-gray-500">
                          {organization.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditOrganization(organization);
                      }}
                      className="text-gray-400 hover:text-blue-600 p-1 rounded"
                      title="Edit organization"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleViewOrganization(organization);
                      }}
                      className="text-gray-400 hover:text-green-600 p-1 rounded"
                      title="View organization"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Organization Description */}
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {organization.description || 'No description provided'}
                </p>

                {/* Organization Info */}
                <div className="space-y-3">
                  {/* Owner */}
                  {owner && (
                    <div className="flex items-center text-sm text-gray-600">
                      <Users className="w-4 h-4 mr-2" />
                      <span>Owner: {owner.name}</span>
                    </div>
                  )}

                  {/* Created Date */}
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>Created {formatDate(organization.created_at)}</span>
                  </div>

                  {/* Projects Count */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Projects:</span>
                    <span className="bg-gray-100 px-2 py-1 rounded-full text-xs font-medium text-gray-700">
                      {organization.projects?.length || 0}
                    </span>
                  </div>
                </div>

                {/* Organization ID */}
                <div className="mt-4 pt-3 border-t border-gray-100">
                  <span className="text-xs text-gray-400">ID: #{organization.id}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredOrganizations.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Building className="w-12 h-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No organizations found</h3>
          <p className="text-gray-500 mb-4">
            {organizations.length === 0 
              ? "Get started by creating your first organization"
              : "Try adjusting your search criteria"
            }
          </p>
          {organizations.length === 0 && (
            <Button
              onClick={handleCreateOrganization}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Organization
            </Button>
          )}
        </div>
      )}

      {/* Organization Modal */}
      <OrganizationModal
        isOpen={isOrgModalOpen}
        onClose={() => setIsOrgModalOpen(false)}
        mode={modalMode}
        organization={selectedOrganization}
        onSubmit={handleOrganizationSubmit}
        onDelete={handleDeleteOrganization}
        users={users}
      />

      {/* Toast */}
      {toast && (
        <Toast
          title={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default OrganizationsPage;