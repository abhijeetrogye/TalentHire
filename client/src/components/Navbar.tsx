import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { Menu, X, Bell, MessageCircle, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const isActive = (path: string) => location.pathname === path;

  const NavLink = ({ to, children }: { to: string; children: React.ReactNode }) => (
    <Link
      to={to}
      onClick={() => setMobileOpen(false)}
      className={cn(
        "px-3 py-2 rounded-md text-sm font-medium transition-colors",
        isActive(to) ? "bg-indigo-50 text-indigo-700" : "text-gray-600 hover:text-indigo-600 hover:bg-gray-50"
      )}
    >
      {children}
    </Link>
  );

  const studentLinks = [
    { to: "/student/dashboard", label: "Dashboard" },
    { to: "/student/profile", label: "Profile" },
    { to: "/student/jobs", label: "Browse Jobs" },
    { to: "/student/applications", label: "Applications" },
    { to: "/student/interviews", label: "Interviews" },
  ];

  const companyLinks = [
    { to: "/company/dashboard", label: "Dashboard" },
    { to: "/company/post-job", label: "Post Job" },
    { to: "/company/applicants", label: "Applicants" },
    { to: "/company/interviews", label: "Interviews" },
    { to: "/company/profile", label: "Profile" },
  ];

  const adminLinks = [
    { to: "/admin/dashboard", label: "Dashboard" },
  ];

  const roleLinks = user?.role === 'student' ? studentLinks : user?.role === 'company' ? companyLinks : user?.role === 'admin' ? adminLinks : [];

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0" onClick={() => setMobileOpen(false)}>
            <img src="/logo.png" alt="TalentHire" className="h-10 w-auto" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {user && roleLinks.map(link => (
              <NavLink key={link.to} to={link.to}>{link.label}</NavLink>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                {/* Chat icon */}
                <Link to="/chat" className="hidden sm:flex h-9 w-9 items-center justify-center rounded-md text-gray-500 hover:text-indigo-600 hover:bg-gray-100 transition-colors relative">
                  <MessageCircle className="h-5 w-5" />
                </Link>

                {/* Notifications with badge */}
                <Link to="/notifications" className="hidden sm:flex h-9 w-9 items-center justify-center rounded-md text-gray-500 hover:text-indigo-600 hover:bg-gray-100 transition-colors relative">
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* Settings */}
                <Link to="/settings" className="hidden sm:flex h-9 w-9 items-center justify-center rounded-md text-gray-500 hover:text-indigo-600 hover:bg-gray-100 transition-colors">
                  <Settings className="h-5 w-5" />
                </Link>

                {/* Desktop logout */}
                <button onClick={handleLogout} className="hidden lg:block text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-md text-sm font-medium transition-colors">
                  Logout
                </button>

                {/* Mobile hamburger */}
                <button onClick={() => setMobileOpen(!mobileOpen)} className="lg:hidden h-9 w-9 flex items-center justify-center rounded-md text-gray-600 hover:bg-gray-100">
                  {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-600 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium">Log in</Link>
                <Link to="/register" className="text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-md text-sm font-medium transition-colors">Sign up</Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {user && mobileOpen && (
        <div className="lg:hidden border-t bg-white shadow-lg animate-in slide-in-from-top-2 duration-200">
          <div className="px-4 py-3 space-y-1">
            {roleLinks.map(link => (
              <NavLink key={link.to} to={link.to}>
                <span className="block py-1">{link.label}</span>
              </NavLink>
            ))}
            <hr className="my-2" />
            <NavLink to="/chat">
              <span className="flex items-center gap-2 py-1"><MessageCircle className="h-4 w-4" /> Chat</span>
            </NavLink>
            <NavLink to="/notifications">
              <span className="flex items-center gap-2 py-1">
                <Bell className="h-4 w-4" /> Notifications
                {unreadCount > 0 && <span className="h-5 min-w-5 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">{unreadCount}</span>}
              </span>
            </NavLink>
            <NavLink to="/settings">
              <span className="flex items-center gap-2 py-1"><Settings className="h-4 w-4" /> Settings</span>
            </NavLink>
            <hr className="my-2" />
            <button onClick={handleLogout} className="w-full text-left text-red-600 hover:bg-red-50 px-3 py-2 rounded-md text-sm font-medium">
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
