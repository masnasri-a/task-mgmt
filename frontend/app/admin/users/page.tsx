'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, MoreVertical, Edit, Trash2, User, Mail, Shield, Calendar } from 'lucide-react';
import { Sidebar } from '@/components/sidebar/Sidebar';
import { useAuthStore } from '@/lib/store';
import { getRoleFromToken, isTokenExpired } from '@/lib/auth';
import { usersAPI } from '@/lib/api';
import { User as UserType } from '@/lib/types';
import UserModal from '@/components/ui/UserModal';
import { Toast } from '@/components/ui/Toast';

export default function UsersPage() {
  const [users, setUsers] = useState<UserType[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showActions, setShowActions] = useState<number | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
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

    loadUsers();
  }, [router, logout]);

  const loadUsers = async () => {
    try {
      setIsLoading(true);
      const response = await usersAPI.getUsers();
      setUsers(response || []);
    } catch (error) {
      console.error('Error loading users:', error);
      setToast({ message: 'Failed to load users', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'bg-purple-100 text-purple-800';
      case 'org_admin':
        return 'bg-blue-100 text-blue-800';
      case 'member':
        return 'bg-green-100 text-green-800';
      case 'viewer':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatRole = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'Super Admin';
      case 'org_admin':
        return 'Org Admin';
      case 'member':
        return 'Member';
      case 'viewer':
        return 'Viewer';
      default:
        return role;
    }
  };

  const handleUserAction = (action: string, user: UserType) => {
    setShowActions(null);
    
    switch (action) {
      case 'edit':
        setSelectedUser(user);
        setModalMode('edit');
        setShowModal(true);
        break;
      case 'view':
        setSelectedUser(user);
        setModalMode('view');
        setShowModal(true);
        break;
      case 'delete':
        setSelectedUser(user);
        setModalMode('edit'); // We'll handle delete within the modal
        setShowModal(true);
        break;
    }
  };

  const handleCreateUser = () => {
    setSelectedUser(null);
    setModalMode('create');
    setShowModal(true);
  };

  const handleModalSubmit = async (data: any) => {
    try {
      if (modalMode === 'create') {
        await usersAPI.createUser(data);
        setToast({ message: 'User created successfully', type: 'success' });
      } else if (modalMode === 'edit' && selectedUser) {
        await usersAPI.updateUser(selectedUser.id, data);
        setToast({ message: 'User updated successfully', type: 'success' });
      }
      await loadUsers();
      setShowModal(false);
    } catch (error) {
      console.error('Error saving user:', error);
      setToast({ message: 'Failed to save user', type: 'error' });
    }
  };

  const handleModalDelete = async (userId: number) => {
    try {
      await usersAPI.deleteUser(userId);
      setToast({ message: 'User deleted successfully', type: 'success' });
      await loadUsers();
      setShowModal(false);
    } catch (error) {
      console.error('Error deleting user:', error);
      setToast({ message: 'Failed to delete user', type: 'error' });
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-lg text-text-secondary">Loading users...</div>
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
              <h1 className="text-2xl font-bold text-text-primary">User Management</h1>
              <p className="text-text-secondary mt-1">{filteredUsers.length} users</p>
            </div>
            <button 
              onClick={handleCreateUser}
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add User
            </button>
          </div>
        </header>

        {/* Search */}
        <div className="bg-white border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex-1 relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredUsers.map((user) => (
              <div key={user.id} className="bg-white rounded-xl shadow-card p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                      <User className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-text-primary">{user.name}</h3>
                      <p className="text-sm text-text-secondary">{user.email}</p>
                    </div>
                  </div>
                  <div className="relative">
                    <button
                      onClick={() => setShowActions(showActions === user.id ? null : user.id)}
                      className="p-1 hover:bg-gray-100 rounded"
                    >
                      <MoreVertical className="w-4 h-4 text-gray-400" />
                    </button>
                    
                    {showActions === user.id && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                        <div className="py-1">
                          <button
                            onClick={() => handleUserAction('view', user)}
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <User className="w-4 h-4 mr-2" />
                            View Details
                          </button>
                          <button
                            onClick={() => handleUserAction('edit', user)}
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Edit User
                          </button>
                          <hr className="my-1" />
                          <button
                            onClick={() => handleUserAction('delete', user)}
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

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                      {formatRole(user.role)}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {user.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-text-secondary">
                      <Mail className="w-4 h-4 mr-2" />
                      <span className="truncate">{user.email}</span>
                    </div>
                    <div className="flex items-center text-sm text-text-secondary">
                      <Shield className="w-4 h-4 mr-2" />
                      <span>{formatRole(user.role)}</span>
                    </div>
                    <div className="flex items-center text-sm text-text-secondary">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span>Joined {new Date(user.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="text-xs text-text-secondary pt-2 border-t border-gray-100">
                    <div className="flex items-center justify-between">
                      <span>Created: {new Date(user.created_at).toLocaleDateString()}</span>
                      <span>Updated: {new Date(user.updated_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <button 
                    onClick={() => handleUserAction('view', user)}
                    className="w-full bg-primary text-white py-2 rounded-lg hover:bg-primary/90 transition-colors text-sm"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <User className="w-12 h-12 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-text-primary mb-2">No users found</h3>
              <p className="text-text-secondary">Try adjusting your search criteria</p>
              <button
                onClick={handleCreateUser}
                className="mt-4 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              >
                Create First User
              </button>
            </div>
          )}
        </main>
      </div>

      {/* User Modal */}
      {showModal && (
        <UserModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onSubmit={handleModalSubmit}
          onDelete={handleModalDelete}
          user={selectedUser || undefined}
          mode={modalMode}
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