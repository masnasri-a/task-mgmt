"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Users, Building, Activity, TrendingUp } from 'lucide-react';
import { Sidebar } from '@/components/sidebar/Sidebar';
import { useAuthStore } from '@/lib/store';
import { getRoleFromToken, isTokenExpired } from '@/lib/auth';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrganizations: 0,
    totalTasks: 0,
    totalProjects: 0,
  });
  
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

    // Fetch admin stats
    // TODO: Implement API call
    setStats({
      totalUsers: 42,
      totalOrganizations: 8,
      totalTasks: 156,
      totalProjects: 23,
    });
  }, [router, logout]);

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Organizations',
      value: stats.totalOrganizations,
      icon: Building,
      color: 'bg-green-500',
      textColor: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Active Tasks',
      value: stats.totalTasks,
      icon: Activity,
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
    {
      title: 'Projects',
      value: stats.totalProjects,
      icon: TrendingUp,
      color: 'bg-purple-500',
      textColor: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
  ];

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-text-primary">Admin Dashboard</h1>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-text-secondary">Welcome back, {user?.name}</span>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statCards.map((card) => (
              <div key={card.title} className={`${card.bgColor} rounded-xl p-6`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{card.title}</p>
                    <p className={`text-3xl font-bold ${card.textColor}`}>{card.value}</p>
                  </div>
                  <div className={`${card.color} rounded-lg p-3`}>
                    <card.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-card p-6 mb-8">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button 
                onClick={() => router.push('/admin/users')}
                className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left transition-colors"
              >
                <Users className="w-8 h-8 text-blue-500 mb-2" />
                <h3 className="font-medium text-gray-900">Manage Users</h3>
                <p className="text-sm text-gray-600">Add, edit, or deactivate user accounts</p>
              </button>
              
              <button 
                onClick={() => router.push('/admin/orgs')}
                className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left transition-colors"
              >
                <Building className="w-8 h-8 text-green-500 mb-2" />
                <h3 className="font-medium text-gray-900">Organizations</h3>
                <p className="text-sm text-gray-600">Manage organization settings</p>
              </button>
              
              <button 
                onClick={() => router.push('/admin/logs')}
                className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left transition-colors"
              >
                <Activity className="w-8 h-8 text-purple-500 mb-2" />
                <h3 className="font-medium text-gray-900">Activity Logs</h3>
                <p className="text-sm text-gray-600">View system activity and audit logs</p>
              </button>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl shadow-card p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Recent Activity</h2>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <Activity className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      User john@example.com created a new task
                    </p>
                    <p className="text-xs text-gray-500">2 minutes ago</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}