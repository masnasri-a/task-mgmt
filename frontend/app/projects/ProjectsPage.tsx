'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Eye, Trash2, Folder, Calendar, Building } from 'lucide-react';
import { Project, Organization, User } from '@/lib/types';
import { projectsAPI, organizationsAPI, usersAPI } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { Toast } from '@/components/ui/Toast';
import ProjectModal from './ProjectModal';

const ProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrg, setSelectedOrg] = useState<string>('');
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | undefined>();
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [projectsData, organizationsData, usersData] = await Promise.all([
        projectsAPI.getProjects(),
        organizationsAPI.getOrganizations(),
        usersAPI.getUsers()
      ]);
      setProjects(projectsData);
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

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesOrg = !selectedOrg || project.org_id.toString() === selectedOrg;
    
    return matchesSearch && matchesOrg;
  });

  const handleCreateProject = () => {
    setSelectedProject(undefined);
    setModalMode('create');
    setIsProjectModalOpen(true);
  };

  const handleEditProject = (project: Project) => {
    setSelectedProject(project);
    setModalMode('edit');
    setIsProjectModalOpen(true);
  };

  const handleViewProject = (project: Project) => {
    setSelectedProject(project);
    setModalMode('view');
    setIsProjectModalOpen(true);
  };

  const handleProjectSubmit = async (projectData: any) => {
    try {
      if (modalMode === 'create') {
        const newProject = await projectsAPI.createProject(projectData);
        setProjects(prev => [...prev, newProject]);
        showToast('Project created successfully', 'success');
      } else if (modalMode === 'edit' && selectedProject) {
        const updatedProject = await projectsAPI.updateProject(selectedProject.id, projectData);
        setProjects(prev => prev.map(project => 
          project.id === selectedProject.id ? updatedProject : project
        ));
        showToast('Project updated successfully', 'success');
      }
      setIsProjectModalOpen(false);
    } catch (error) {
      console.error('Error saving project:', error);
      showToast('Failed to save project', 'error');
    }
  };

  const handleDeleteProject = async (projectId: number) => {
    try {
      await projectsAPI.deleteProject(projectId);
      setProjects(prev => prev.filter(project => project.id !== projectId));
      showToast('Project deleted successfully', 'success');
      setIsProjectModalOpen(false);
    } catch (error) {
      console.error('Error deleting project:', error);
      showToast('Failed to delete project', 'error');
    }
  };

  const getOrganization = (orgId: number) => {
    return organizations.find(org => org.id === orgId);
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
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <Button
            onClick={handleCreateProject}
            className="bg-indigo-600 hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Project
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-64 relative">
            <Input
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>
          
          <Select
            value={selectedOrg}
            onChange={(e) => setSelectedOrg(e.target.value)}
          >
            <option value="">All Organizations</option>
            {organizations.map(org => (
              <option key={org.id} value={org.id.toString()}>
                {org.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map(project => {
          const organization = getOrganization(project.org_id);
          return (
            <div
              key={project.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200 cursor-pointer group"
              onClick={() => handleViewProject(project)}
            >
              <div className="p-6">
                {/* Project Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mr-3">
                      <Folder className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
                        {project.name}
                      </h3>
                      {organization && (
                        <p className="text-sm text-gray-500 flex items-center">
                          <Building className="w-3 h-3 mr-1" />
                          {organization.name}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditProject(project);
                      }}
                      className="text-gray-400 hover:text-blue-600 p-1 rounded"
                      title="Edit project"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleViewProject(project);
                      }}
                      className="text-gray-400 hover:text-green-600 p-1 rounded"
                      title="View project"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Project Description */}
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {project.description || 'No description provided'}
                </p>

                {/* Project Stats */}
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    <span>Created {formatDate(project.created_at)}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="bg-gray-100 px-2 py-1 rounded-full text-xs">
                      {project.tasks?.length || 0} tasks
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                    <span>Progress</span>
                    <span>
                      {project.tasks ? 
                        Math.round((project.tasks.filter(task => task.status === 'done').length / project.tasks.length) * 100) || 0
                        : 0}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                      style={{ 
                        width: project.tasks ? 
                          `${Math.round((project.tasks.filter(task => task.status === 'done').length / project.tasks.length) * 100) || 0}%`
                          : '0%'
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredProjects.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Folder className="w-12 h-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No projects found</h3>
          <p className="text-gray-500 mb-4">
            {projects.length === 0 
              ? "Get started by creating your first project"
              : "Try adjusting your search or filter criteria"
            }
          </p>
          {projects.length === 0 && (
            <Button
              onClick={handleCreateProject}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Project
            </Button>
          )}
        </div>
      )}

      {/* Project Modal */}
      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        mode={modalMode}
        project={selectedProject}
        onSubmit={handleProjectSubmit}
        onDelete={handleDeleteProject}
        organizations={organizations}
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

export default ProjectsPage;