"use client";

import { 
  Home, 
  FolderOpen, 
  CheckSquare, 
  Users, 
  Settings, 
  BarChart3, 
  LogOut, 
  Building, 
  Shield, 
  Activity 
} from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';

interface SidebarItemProps {
  icon: any;
  label: string;
  href: string;
  isActive?: boolean;
  onClick?: () => void;
}

const SidebarItem = ({ icon: Icon, label, href, isActive, onClick }: SidebarItemProps) => {
  const router = useRouter();
  
  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      router.push(href);
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-colors ${
        isActive 
          ? 'bg-primary text-white' 
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
      }`}
    >
      <Icon className="w-5 h-5 mr-3" />
      <span className="font-medium">{label}</span>
    </button>
  );
};

export const Sidebar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    router.push('/login');
  };

  const menuItems = [
    { icon: Home, label: 'Dashboard', href: '/dashboard' },
    { icon: FolderOpen, label: 'Projects', href: '/projects' },
    { icon: CheckSquare, label: 'Tasks', href: '/tasks' },
    { icon: Users, label: 'Team', href: '/team' },
    { icon: BarChart3, label: 'Reports', href: '/reports' },
  ];

  // Admin menu items
  const adminItems = user?.role === 'super_admin' ? [
    { icon: Shield, label: 'User Management', href: '/admin/users' },
    { icon: Building, label: 'Organizations', href: '/admin/orgs' },
    { icon: Activity, label: 'Activity Logs', href: '/admin/logs' },
  ] : [];

  return (
    <div className="w-64 bg-sidebar border-r border-border h-full flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mr-3">
            <span className="text-white font-bold text-lg">P</span>
          </div>
          <span className="text-xl font-bold text-text-primary">ProTasks</span>
        </div>
      </div>

      {/* User Info */}
      {user && (
        <div className="p-4 border-b border-border">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center mr-3">
              <span className="text-sm font-medium text-gray-600">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="font-medium text-text-primary">{user.name}</p>
              <p className="text-sm text-text-secondary capitalize">{user.role.replace('_', ' ')}</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {/* Regular Menu */}
        {menuItems.map((item) => (
          <SidebarItem
            key={item.href}
            icon={item.icon}
            label={item.label}
            href={item.href}
            isActive={pathname === item.href}
          />
        ))}

        {/* Admin Section */}
        {adminItems.length > 0 && (
          <>
            <div className="pt-6 pb-2">
              <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wide">
                Administration
              </h3>
            </div>
            {adminItems.map((item) => (
              <SidebarItem
                key={item.href}
                icon={item.icon}
                label={item.label}
                href={item.href}
                isActive={pathname === item.href}
              />
            ))}
          </>
        )}
      </nav>

      {/* Bottom Menu */}
      <div className="p-4 border-t border-border space-y-2">
        <SidebarItem
          icon={Settings}
          label="Settings"
          href="/settings"
          isActive={pathname === '/settings'}
        />
        <SidebarItem
          icon={LogOut}
          label="Logout"
          href="#"
          onClick={handleLogout}
        />
      </div>
    </div>
  );
};