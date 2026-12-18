import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button, Avatar } from '../ui';
import { useApp } from '../../context/AppContext';
import { Menu, X, Heart, User, LogOut, Bell, Settings, Shield, Droplet, ShieldAlert } from 'lucide-react';

export function Header() {
  const {
    user,
    isAuthenticated,
    logout,
    notifications,
    unreadNotificationsCount,
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/find-donors', label: 'Find Donors' },
    { path: '/request-blood', label: 'Request Blood' },
    { path: '/hospitals', label: 'Hospitals' },
    { path: '/about', label: 'About' },
  ];

  const isActive = (path: string) => location.pathname === path;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const profileItems = isAuthenticated
    ? [
        { label: 'Dashboard', onClick: () => { setIsProfileOpen(false); navigate('/dashboard'); }, icon: <User className="w-4 h-4" /> },
        { label: 'My Requests', onClick: () => { setIsProfileOpen(false); navigate('/dashboard'); }, icon: <Heart className="w-4 h-4" /> },
        { label: 'Donation History', onClick: () => { setIsProfileOpen(false); navigate('/dashboard'); }, icon: <Droplet className="w-4 h-4" /> },
        ...(user?.role === 'admin'
          ? [{ label: 'Admin Dashboard', onClick: () => { setIsProfileOpen(false); navigate('/admin'); }, icon: <ShieldAlert className="w-4 h-4" /> }]
          : []),
        { label: 'Settings', onClick: () => { setIsProfileOpen(false); navigate('/dashboard?settings=1'); }, icon: <Settings className="w-4 h-4" /> },
        { label: 'Logout', onClick: () => { logout(); setIsProfileOpen(false); navigate('/'); }, icon: <LogOut className="w-4 h-4" />, danger: true },
      ]
    : [
        { label: 'Login', onClick: () => { setIsProfileOpen(false); navigate('/login'); }, icon: <User className="w-4 h-4" /> },
        { label: 'Register as Donor', onClick: () => { setIsProfileOpen(false); navigate('/register?role=donor'); }, icon: <Heart className="w-4 h-4" /> },
        { label: 'Register as Recipient', onClick: () => { setIsProfileOpen(false); navigate('/register?role=recipient'); }, icon: <User className="w-4 h-4" /> },
      ];

  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-b border-gray-100">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2" aria-label="BloodConnect Home">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900 hidden sm:block">BloodConnect</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? 'text-primary-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {link.label}
              </Link>
            ))}
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className={`text-sm font-medium transition-colors ${
                  isActive('/admin') ? 'text-primary-600' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Admin
              </Link>
            )}
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-3">
            {/* Notification Bell */}
            {isAuthenticated && (
              <div ref={notificationsRef} className="relative">
                <button
                  onClick={() => {
                    setIsNotificationsOpen(!isNotificationsOpen);
                    fetchNotifications();
                  }}
                  className="relative p-2 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                  aria-label={`Notifications${unreadNotificationsCount > 0 ? `, ${unreadNotificationsCount} unread` : ''}`}
                >
                  <Bell className="w-5 h-5" />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-medium rounded-full flex items-center justify-center">
                      {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                    </span>
                  )}
                </button>

                {isNotificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-gray-200 shadow-lg animate-in slide-down z-50">
                    <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">Notifications</h3>
                      <Button variant="ghost" size="sm" onClick={() => markAllNotificationsRead()}>
                        Mark all read
                      </Button>
                    </div>
                    <div className="max-h-96 overflow-y-auto divide-y divide-gray-100">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-gray-500">No notifications yet</div>
                      ) : (
                        notifications.map((notif) => (
                          <button
                            key={notif.id}
                            onClick={() => {
                              markNotificationRead(notif.id);
                              setIsNotificationsOpen(false);
                              if (notif.relatedId) {
                                navigate(`/request-status/${notif.relatedId}`);
                              }
                            }}
                            className={`w-full text-left p-3.5 hover:bg-gray-50 transition-colors ${
                              !notif.isRead ? 'bg-primary-50/40' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-medium text-gray-900">{notif.title}</p>
                              {!notif.isRead && <span className="w-2 h-2 rounded-full bg-primary-600 mt-1.5 flex-shrink-0" />}
                            </div>
                            <p className="text-xs text-gray-600 mt-1">{notif.message}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Profile Menu */}
            <div ref={profileRef} className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-gray-100 transition-colors"
                aria-expanded={isProfileOpen}
                aria-haspopup="true"
              >
                {isAuthenticated && user?.avatar ? (
                  <Avatar src={user.avatar} name={user.name} size="sm" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                    <User className="w-4 h-4 text-gray-500" />
                  </div>
                )}
                {isAuthenticated && !user?.avatar && (
                  <span className="hidden sm:block text-sm font-medium text-gray-700">
                    {user?.name?.split(' ')[0]}
                  </span>
                )}
                {!isAuthenticated && <span className="hidden sm:block text-sm font-medium text-gray-700">Account</span>}
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-gray-200 shadow-lg animate-in slide-down z-50">
                  {isAuthenticated && user && (
                    <div className="p-4 border-b border-gray-100">
                      <p className="font-medium text-gray-900">{user.name}</p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="px-2 py-1 text-xs bg-primary-100 text-primary-700 rounded-full">
                          {user.bloodType}
                        </span>
                        {user.isVerified && (
                          <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full flex items-center gap-1">
                            <Shield className="w-3 h-3" />
                            Verified
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                  <div className="py-1">
                    {profileItems.map((item, index) => (
                      <button
                        key={index}
                        onClick={item.onClick}
                        className={`w-full px-4 py-2.5 text-left flex items-center gap-3 text-sm transition-colors ${
                          item.danger ? 'text-red-600 hover:bg-red-50' : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {item.icon}
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-xl text-gray-600 hover:bg-gray-100"
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 animate-in slide-down">
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`px-3 py-2 rounded-lg text-base font-medium ${
                    isActive(link.path)
                      ? 'bg-primary-50 text-primary-600'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setIsMenuOpen(false)}
                  className="px-3 py-2 rounded-lg text-base font-medium text-gray-600 hover:bg-gray-50"
                >
                  Admin
                </Link>
              )}
              {!isAuthenticated && (
                <div className="pt-2 border-t border-gray-100 flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setIsMenuOpen(false);
                      navigate('/login');
                    }}
                  >
                    Login
                  </Button>
                  <Button
                    variant="primary"
                    className="flex-1"
                    onClick={() => {
                      setIsMenuOpen(false);
                      navigate('/register');
                    }}
                  >
                    Register
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
