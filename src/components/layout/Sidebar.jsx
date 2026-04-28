import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { 
  Home, 
  BookOpen, 
  MessageSquare, 
  LogOut, 
  Sun, 
  Moon, 
  Menu, 
  X,
  FileText,
  PlusSquare,
  LayoutGrid,
  BarChart2,
  Settings
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const adminLinks = [
    { name: 'Overview', path: '/admin-dashboard', icon: <LayoutGrid size={20} /> },
    { name: 'Create Form', path: '/admin/create-form', icon: <PlusSquare size={20} /> },
    { name: 'Manage Forms', path: '/admin/manage-forms', icon: <MessageSquare size={20} /> },
    { name: 'Analytics', path: '/admin/analytics', icon: <BarChart2 size={20} /> },
    { name: 'Courses', path: '/courses', icon: <BookOpen size={20} /> },
  ];

  const studentLinks = [
    { name: 'Dashboard', path: '/student-dashboard', icon: <Home size={20} /> },
    { name: 'All Courses', path: '/courses', icon: <BookOpen size={20} /> },
    { name: 'My Feedbacks', path: '/my-feedbacks', icon: <MessageSquare size={20} /> },
  ];

  const isAdmin = user?.role === 'ROLE_ADMIN';
  const links = isAdmin ? adminLinks : studentLinks;

  const toggleSidebar = () => setIsOpen(!isOpen);

  return (
    <>
      {/* Mobile Toggle */}
      <button 
        onClick={toggleSidebar}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-indigo-600 text-white rounded-lg"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <div className={`
        w-64 h-screen bg-[#24296B] text-white
        flex flex-col fixed left-0 top-0 z-40 transition-transform duration-300
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-8 flex items-center space-x-3 border-b border-white/10 mb-8">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
             <BookOpen size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight leading-tight uppercase text-white">EvalPro</h1>
            <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest">Evaluation System</p>
          </div>
        </div>
        
        <div className="flex-1 py-2 overflow-y-auto">
          {isAdmin && (
            <div className="px-8 mt-6 mb-4 text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">
              Administration
            </div>
          )}
          
          {links.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                `flex items-center space-x-4 px-8 py-3.5 transition-all relative ${
                  isActive 
                    ? 'bg-white/10 text-white font-bold' 
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-white rounded-r-full" />}
                  {link.icon}
                  <span className="text-sm tracking-wide">{link.name}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>

        <div className="p-8 space-y-6 border-t border-white/10 bg-black/10">
          <button
            onClick={toggleTheme}
            className="flex items-center space-x-4 text-white/60 hover:text-white w-full transition-all group"
          >
            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-all">
               {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </div>
            <span className="text-sm font-bold tracking-tight">{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 rounded-2xl bg-white/20 border border-white/10 flex items-center justify-center text-white font-black shadow-lg">
              {user?.name?.charAt(0)}
            </div>
            <div className="overflow-hidden">
               <p className="text-sm font-black text-white tracking-tight truncate">{user?.name}</p>
               <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest">{user?.role?.replace('ROLE_', '')}</p>
            </div>
          </div>
          
          <button
            onClick={logout}
            className="flex items-center space-x-4 text-white/60 hover:text-rose-400 transition-all w-full group"
          >
            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-rose-500/20 group-hover:text-rose-400 transition-all">
               <LogOut size={18} />
            </div>
            <span className="text-sm font-bold tracking-tight">Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
