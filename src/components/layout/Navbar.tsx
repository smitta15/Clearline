import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { NotificationDropdown } from '../notifications/NotificationDropdown';
import {
  Shield,
  GraduationCap,
  Building2,
  FileCheck,
  LogOut,
  Menu,
  X,
  Search,
  User,
  Activity,
  Award,
  Users,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path: string) => {
    return location.pathname === path || (path !== '/' && location.pathname.startsWith(path));
  };

  const navItemClass = (path: string) =>
    `px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
      isActive(path)
        ? 'bg-emerald-900 text-white shadow-sm'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-800 to-teal-950 text-white flex items-center justify-center font-bold text-lg shadow-sm group-hover:scale-105 transition-transform">
              C
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-slate-900 text-sm tracking-tight">Clearline</span>
              </div>
              <span className="text-xs text-slate-500 font-medium block">
                Student clearance management
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {!user && (
              <>
                <Link to="/" className={navItemClass('/')}>
                  Home
                </Link>
                <Link to="/verify" className={navItemClass('/verify')}>
                  <Search className="w-3.5 h-3.5" />
                  Verify Certificate
                </Link>
                <Link
                  to="/login"
                  className="ml-3 px-4 py-1.5 text-xs font-bold text-white bg-emerald-800 hover:bg-emerald-700 rounded-lg transition-colors shadow-sm"
                >
                  Portal Login
                </Link>
              </>
            )}

            {user?.role === 'student' && (
              <>
                <Link to="/student/dashboard" className={navItemClass('/student/dashboard')}>
                  <GraduationCap className="w-4 h-4" />
                  Dashboard
                </Link>
                <Link to="/student/clearance" className={navItemClass('/student/clearance')}>
                  <FileCheck className="w-4 h-4" />
                  Clearance Status
                </Link>
                <Link to="/student/profile" className={navItemClass('/student/profile')}>
                  <User className="w-4 h-4" />
                  Profile
                </Link>
              </>
            )}

            {user?.role === 'department_staff' && (
              <>
                <Link to="/department/dashboard" className={navItemClass('/department/dashboard')}>
                  <Building2 className="w-4 h-4" />
                  {user.department ? `${user.department.charAt(0).toUpperCase() + user.department.slice(1)} Dashboard` : 'Dashboard'}
                </Link>
                <Link to="/department/requests" className={navItemClass('/department/requests')}>
                  <FileCheck className="w-4 h-4" />
                  Review Requests
                </Link>
              </>
            )}

            {user?.role === 'admin' && (
              <>
                <Link to="/admin/dashboard" className={navItemClass('/admin/dashboard')}>
                  <Activity className="w-4 h-4" />
                  Overview
                </Link>
                <Link to="/admin/students" className={navItemClass('/admin/students')}>
                  <Users className="w-4 h-4" />
                  Students
                </Link>
                <Link to="/admin/requests" className={navItemClass('/admin/requests')}>
                  <FileCheck className="w-4 h-4" />
                  Clearances
                </Link>
                <Link to="/admin/certificates" className={navItemClass('/admin/certificates')}>
                  <Award className="w-4 h-4" />
                  Certificates
                </Link>
                <Link to="/admin/audit-logs" className={navItemClass('/admin/audit-logs')}>
                  <Shield className="w-4 h-4" />
                  Audit Logs
                </Link>
              </>
            )}
          </nav>

          {/* Right Header: Notification + User Profile / Logout */}
          <div className="flex items-center gap-2 sm:gap-3">
            {user && (
              <>
                <NotificationDropdown userId={user.id} />

                <div className="h-6 w-px bg-slate-200 hidden sm:block" />

                <div className="hidden sm:flex items-center gap-2 text-left">
                  <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-xs text-slate-700">
                    {user.full_name.charAt(0)}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-800 block leading-tight truncate max-w-[130px]">
                      {user.full_name}
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-800 capitalize block">
                      {user.role === 'department_staff' ? `${user.department} Staff` : user.role}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            )}

            {/* Mobile Hamburger toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-1">
          {!user ? (
            <>
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Home
              </Link>
              <Link
                to="/verify"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Verify Certificate
              </Link>
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-semibold text-emerald-900 bg-emerald-50"
              >
                Login
              </Link>
            </>
          ) : (
            <>
              <div className="p-3 mb-2 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-900 text-white flex items-center justify-center font-bold text-sm">
                  {user.full_name.charAt(0)}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">{user.full_name}</p>
                  <p className="text-[11px] text-slate-500 capitalize">{user.role} {user.department && `(${user.department})`}</p>
                </div>
              </div>

              {user.role === 'student' && (
                <>
                  <Link
                    to="/student/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/student/clearance"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Clearance Status
                  </Link>
                  <Link
                    to="/student/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    My Profile
                  </Link>
                </>
              )}

              {user.role === 'department_staff' && (
                <>
                  <Link
                    to="/department/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Department Dashboard
                  </Link>
                  <Link
                    to="/department/requests"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Clearance Requests
                  </Link>
                </>
              )}

              {user.role === 'admin' && (
                <>
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Overview Dashboard
                  </Link>
                  <Link
                    to="/admin/students"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    All Students
                  </Link>
                  <Link
                    to="/admin/requests"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Clearance Requests
                  </Link>
                  <Link
                    to="/admin/certificates"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Certificates
                  </Link>
                  <Link
                    to="/admin/audit-logs"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Audit Logs
                  </Link>
                </>
              )}

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full text-left px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg mt-2 flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
};
