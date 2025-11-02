'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, Filter, MoreVertical, Edit, Trash2, Building, Users } from 'lucide-react';
import { Sidebar } from '@/components/sidebar/Sidebar';
import { useAuthStore } from '@/lib/store';
import { getRoleFromToken, isTokenExpired } from '@/lib/auth';
import { organizationsAPI } from '@/lib/api';
import { Organization } from '@/lib/types';
import OrganizationModal from './OrganizationModal';
import { Toast } from '@/components/ui/Toast';

export default function OrganizationsPageComponent() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showActions, setShowActions] = useState<number | null>(null);
  const [selectedOrganization, setSelectedOrganization] = useState<Organization | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [users, setUsers] = useState<any[]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  
  const router = useRouter();
  const { user, logout } = useAuthStore();

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    
    if (!token || isTokenExpired(token)) {
      logout();
      router.push('/login');
      return;
    }

    const role = getRoleFromToken(token);
    if (role !== 'super_admin') {
      router.push('/dashboard');
      return;
    }

    loadOrganizations();
  }, [router, logout]);

  const loadOrganizations = async () => {
    try {
      setIsLoading(true);
      const response = await organizationsAPI.getOrganizations();
      setOrganizations(response || []);
    } catch (error) {
      console.error('Error loading organizations:', error);
      setToast({ message: 'Failed to load organizations', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredOrganizations = organizations.filter(org => {
    const matchesSearch = org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         org.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      case 'suspended':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatLastActivity = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays < 1) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  const handleOrgAction = (action: string, org: Organization) => {
    setShowActions(null);
    
    switch (action) {
      case 'edit':
        setSelectedOrganization(org);
        setModalMode('edit');
        setShowModal(true);
        break;
      case 'view':
        setSelectedOrganization(org);
        setModalMode('view');
        setShowModal(true);
        break;
      case 'delete':
        setSelectedOrganization(org);
        setModalMode('edit'); // We'll handle delete within the modal
        setShowModal(true);
        break;
    }
  };

  const handleCreateOrganization = () => {
    setSelectedOrganization(null);
    setModalMode('create');
    setShowModal(true);
  };

  const handleModalSubmit = async (data: any) => {
    try {
      if (modalMode === 'create') {
        await organizationsAPI.createOrganization(data);
        setToast({ message: 'Organization created successfully', type: 'success' });
      } else if (modalMode === 'edit' && selectedOrganization) {
        await organizationsAPI.updateOrganization(selectedOrganization.id, data);
        setToast({ message: 'Organization updated successfully', type: 'success' });
      }
      await loadOrganizations();
      setShowModal(false);
    } catch (error) {
      console.error('Error saving organization:', error);
      setToast({ message: 'Failed to save organization', type: 'error' });
    }
  };

  const handleModalDelete = async (organizationId: number) => {
    try {
      await organizationsAPI.deleteOrganization(organizationId);
      setToast({ message: 'Organization deleted successfully', type: 'success' });
      await loadOrganizations();
      setShowModal(false);
    } catch (error) {
      console.error('Error deleting organization:', error);
      setToast({ message: 'Failed to delete organization', type: 'error' });
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-lg text-text-secondary">Loading organizations...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-text-primary">Organization Management</h1>
              <p className="text-text-secondary mt-1">{filteredOrganizations.length} organizations</p>
            </div>
            <button 
              onClick={handleCreateOrganization}
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Organization
            </button>
          </div>
        </header>

        {/* Filters */}
        <div className="bg-white border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex-1 relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search organizations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredOrganizations.map((org) => (
              <div key={org.id} className="bg-white rounded-xl shadow-card p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                      <Building className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-text-primary">{org.name}</h3>
                      <p className="text-sm text-text-secondary">Organization #{org.id}</p>
                    </div>
                  </div>
                  <div className="relative">
                    <button
                      onClick={() => setShowActions(showActions === org.id ? null : org.id)}
                      className="p-1 hover:bg-gray-100 rounded"
                    >
                      <MoreVertical className="w-4 h-4 text-gray-400" />
                    </button>
                    
                    {showActions === org.id && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                        <div className="py-1">
                          <button
                            onClick={() => handleOrgAction('view', org)}
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <Building className="w-4 h-4 mr-2" />
                            View Details
                          </button>
                          <button
                            onClick={() => handleOrgAction('edit', org)}
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Edit Organization
                          </button>
                          <hr className="my-1" />
                          <button
                            onClick={() => handleOrgAction('delete', org)}
                            className="flex items-center w-full px-4 py-2 text-sm text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-sm text-text-secondary mb-4 line-clamp-2">{org.description}</p>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${org.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {org.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-text-secondary">
                      <Building className="w-4 h-4 mr-2" />
                      <span className="truncate">{org.description}</span>
                    </div>
                    {org.owner && (
                      <div className="flex items-center text-sm text-text-secondary">
                        <Users className="w-4 h-4 mr-2" />
                        <span>Owner: {org.owner.name}</span>
                      </div>
                    )}
                  </div>

                  <div className="text-xs text-text-secondary pt-2 border-t border-gray-100">
                    <div className="flex items-center justify-between">
                      <span>Created: {new Date(org.created_at).toLocaleDateString()}</span>
                      <span>Updated: {new Date(org.updated_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <button 
                    onClick={() => handleOrgAction('view', org)}
                    className="w-full bg-primary text-white py-2 rounded-lg hover:bg-primary/90 transition-colors text-sm"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredOrganizations.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <Building className="w-12 h-12 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-text-primary mb-2">No organizations found</h3>
              <p className="text-text-secondary">Try adjusting your search or filter criteria</p>
              <button
                onClick={handleCreateOrganization}
                className="mt-4 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              >
                Create First Organization
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Organization Modal */}
      {showModal && (
        <OrganizationModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onSubmit={handleModalSubmit}
          onDelete={handleModalDelete}
          organization={selectedOrganization || undefined}
          mode={modalMode}
          users={users}
        />
      )}

      {/* Toast */}
      {toast && (
        <Toast
          title={toast.type === 'success' ? 'Success' : 'Error'}
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}