import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Users,
  FolderKanban,
  ClipboardList,
  UserCog,
  LogOut,
  Receipt,
} from 'lucide-react';
import useAuthStore from '../../store/authStore';

const menuItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['super_admin', 'admin', 'manager', 'employee'] },
  { path: '/invoices', label: 'Invoices', icon: Receipt, roles: ['super_admin', 'admin'] },
  { path: '/clients', label: 'Clients', icon: Users, roles: ['super_admin', 'admin'] },
  { path: '/projects', label: 'Projects', icon: FolderKanban, roles: ['super_admin', 'admin', 'manager', 'employee'] },
  { path: '/tasks', label: 'Tasks', icon: ClipboardList, roles: ['super_admin', 'admin', 'manager', 'employee'] },
  { path: '/employees', label: 'Employees', icon: UserCog, roles: ['super_admin', 'admin', 'manager'] },
  { path: '/reports', label: 'Reports', icon: FileText, roles: ['super_admin', 'admin'] },
];

export default function Sidebar() {
  const { user, logout } = useAuthStore();

  const filteredMenu = menuItems.filter((item) =>
    item.roles.includes(user?.role)
  );

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen flex flex-col">
      <div className="p-5 border-b border-gray-700">
        <h1 className="text-xl font-bold text-blue-400">IT Billing</h1>
        <p className="text-xs text-gray-400 mt-1">Management Software</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {filteredMenu.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              }`
            }
          >
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold">
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-medium">{user?.name}</p>
            <p className="text-xs text-gray-400 capitalize">
              {user?.role?.replace('_', ' ')}
            </p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 text-gray-400 hover:text-red-400 text-sm w-full px-2 py-1.5 transition-colors"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </aside>
  );
}
