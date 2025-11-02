"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart3, TrendingUp, TrendingDown, Users, CheckCircle, Clock, Calendar, Download, Filter } from 'lucide-react';
import { Sidebar } from '@/components/sidebar/Sidebar';
import { useAuthStore } from '@/lib/store';
import { isTokenExpired } from '@/lib/auth';

interface ReportData {
  totalProjects: number;
  completedProjects: number;
  totalTasks: number;
  completedTasks: number;
  totalUsers: number;
  activeUsers: number;
  productivityScore: number;
  weeklyProgress: Array<{
    week: string;
    completed: number;
    created: number;
  }>;
  projectStatus: Array<{
    status: string;
    count: number;
    percentage: number;
  }>;
  teamPerformance: Array<{
    name: string;
    tasksCompleted: number;
    efficiency: number;
  }>;
}

export default function ReportsPage() {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [dateRange, setDateRange] = useState('30');
  const [reportType, setReportType] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  
  const router = useRouter();
  const { user, logout } = useAuthStore();

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    
    if (!token || isTokenExpired(token)) {
      logout();
      router.push('/login');
      return;
    }

    // Mock data - replace with actual API call
    const mockReportData: ReportData = {
      totalProjects: 12,
      completedProjects: 8,
      totalTasks: 156,
      completedTasks: 98,
      totalUsers: 24,
      activeUsers: 18,
      productivityScore: 87,
      weeklyProgress: [
        { week: 'Week 1', completed: 15, created: 18 },
        { week: 'Week 2', completed: 12, created: 20 },
        { week: 'Week 3', completed: 18, created: 25 },
        { week: 'Week 4', completed: 21, created: 22 },
      ],
      projectStatus: [
        { status: 'Completed', count: 8, percentage: 67 },
        { status: 'In Progress', count: 3, percentage: 25 },
        { status: 'On Hold', count: 1, percentage: 8 },
      ],
      teamPerformance: [
        { name: 'John Doe', tasksCompleted: 23, efficiency: 92 },
        { name: 'Jane Smith', tasksCompleted: 18, efficiency: 88 },
        { name: 'Mike Johnson', tasksCompleted: 15, efficiency: 85 },
        { name: 'Sarah Wilson', tasksCompleted: 31, efficiency: 95 },
      ],
    };

    setReportData(mockReportData);
    setIsLoading(false);
  }, [router, logout, dateRange]);

  const StatCard = ({ title, value, subtitle, icon: Icon, trend, trendValue }: any) => (
    <div className="bg-white rounded-xl shadow-card p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
          {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className="flex flex-col items-end">
          <div className="p-3 bg-blue-50 rounded-lg">
            <Icon className="w-6 h-6 text-blue-600" />
          </div>
          {trend && (
            <div className={`flex items-center mt-2 ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
              {trend === 'up' ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
              <span className="text-sm font-medium">{trendValue}%</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-lg text-text-secondary">Loading reports...</div>
        </div>
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-lg text-text-secondary">Failed to load reports</div>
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
              <h1 className="text-2xl font-bold text-text-primary">Reports & Analytics</h1>
              <p className="text-text-secondary mt-1">Track your team's performance and project progress</p>
            </div>
            <div className="flex items-center space-x-3">
              <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <Download className="w-4 h-4 mr-2" />
                Export
              </button>
              <button className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors">
                Generate Report
              </button>
            </div>
          </div>
        </header>

        {/* Filters */}
        <div className="bg-white border-b border-border px-6 py-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="overview">Overview</option>
                <option value="projects">Projects</option>
                <option value="tasks">Tasks</option>
                <option value="team">Team Performance</option>
              </select>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 3 months</option>
                <option value="365">Last year</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Total Projects"
              value={reportData.totalProjects}
              subtitle={`${reportData.completedProjects} completed`}
              icon={BarChart3}
              trend="up"
              trendValue="12"
            />
            <StatCard
              title="Total Tasks"
              value={reportData.totalTasks}
              subtitle={`${reportData.completedTasks} completed`}
              icon={CheckCircle}
              trend="up"
              trendValue="8"
            />
            <StatCard
              title="Team Members"
              value={reportData.totalUsers}
              subtitle={`${reportData.activeUsers} active`}
              icon={Users}
              trend="up"
              trendValue="5"
            />
            <StatCard
              title="Productivity Score"
              value={`${reportData.productivityScore}%`}
              subtitle="Team efficiency"
              icon={TrendingUp}
              trend="up"
              trendValue="3"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Weekly Progress Chart */}
            <div className="bg-white rounded-xl shadow-card p-6">
              <h3 className="text-lg font-semibold text-text-primary mb-4">Weekly Progress</h3>
              <div className="space-y-4">
                {reportData.weeklyProgress.map((week, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">{week.week}</span>
                      <span className="text-gray-900">{week.completed} completed / {week.created} created</span>
                    </div>
                    <div className="flex space-x-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full"
                          style={{ width: `${(week.completed / week.created) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Project Status Distribution */}
            <div className="bg-white rounded-xl shadow-card p-6">
              <h3 className="text-lg font-semibold text-text-primary mb-4">Project Status</h3>
              <div className="space-y-4">
                {reportData.projectStatus.map((status, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">{status.status}</span>
                      <span className="text-gray-900">{status.count} ({status.percentage}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          status.status === 'Completed' ? 'bg-green-500' :
                          status.status === 'In Progress' ? 'bg-blue-500' :
                          'bg-yellow-500'
                        }`}
                        style={{ width: `${status.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Team Performance */}
          <div className="bg-white rounded-xl shadow-card p-6 mb-8">
            <h3 className="text-lg font-semibold text-text-primary mb-4">Team Performance</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Member</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tasks Completed</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Efficiency</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Performance</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {reportData.teamPerformance.map((member, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center mr-3">
                            <span className="text-sm font-medium text-gray-600">
                              {member.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <span className="text-sm font-medium text-gray-900">{member.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {member.tasksCompleted}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                            <div 
                              className="bg-blue-500 h-2 rounded-full"
                              style={{ width: `${member.efficiency}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-900">{member.efficiency}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          member.efficiency >= 90 ? 'bg-green-100 text-green-800' :
                          member.efficiency >= 80 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {member.efficiency >= 90 ? 'Excellent' :
                           member.efficiency >= 80 ? 'Good' : 'Needs Improvement'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl shadow-card p-6">
            <h3 className="text-lg font-semibold text-text-primary mb-4">Recent Activity</h3>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      Task "Design homepage mockup" was completed by John Doe
                    </p>
                    <div className="flex items-center text-xs text-gray-500 mt-1">
                      <Calendar className="w-3 h-3 mr-1" />
                      2 hours ago
                    </div>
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