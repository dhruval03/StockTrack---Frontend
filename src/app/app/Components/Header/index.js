'use client';

import { Menu, Bell, ChevronDown, X, User, Moon, Sun } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { getAuth, logout } from '@/app/utils/auth';
import { useTheme } from '@/app/app/Components/contexts/ThemeContext';

export default function Header({ onMenuClick, isSidebarOpen }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [notificationCount] = useState(3); // Example notification count
  const { isDarkMode, toggleDarkMode } = useTheme(); // Use the theme context

  const toggleDropdown = () => setDropdownOpen((prev) => !prev);

  const handleLogout = () => {
    logout();
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownOpen && !event.target.closest('.user-dropdown')) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  // Safely access localStorage after mount
  useEffect(() => {
    const { user } = getAuth();
    setUser(user);
  }, []);

  return (
    <header className={`${
  isDarkMode 
    ? 'bg-slate-900/95 border-slate-700/50' 
    : 'bg-white/95 border-slate-200/60'
} backdrop-blur-md border-b px-4 lg:px-6 py-3 shadow-lg flex items-center justify-between z-50 sticky top-0 transition-all duration-300`}>
      {/* Mobile Menu Button */}
      <button
        onClick={onMenuClick}
        className={`md:hidden p-2 rounded-xl transition-all duration-200 ease-in-out transform hover:scale-105 active:scale-95 ${
          isDarkMode
            ? 'text-slate-300 hover:bg-slate-800/80 hover:text-emerald-400'
            : 'text-slate-700 hover:bg-slate-100/80 hover:text-emerald-600'
        }`}
        aria-label="Toggle menu"
      >
        {isSidebarOpen ? (
          <X className="w-5 h-5" />
        ) : (
          <Menu className="w-5 h-5" />
        )}
      </button>

      {/* Logo and Title */}
      <div className="flex items-center space-x-3 group">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl blur-sm opacity-75 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative bg-gradient-to-br from-emerald-500 to-emerald-600 p-2 rounded-xl shadow-lg ring-1 ring-emerald-400/20">
            <Image 
              src="/logo.png" 
              alt="StockTrack Logo" 
              width={24} 
              height={24}
              className="relative z-10"
            />
          </div>
        </div>
        <div className="flex flex-col">
          <span className="text-xl font-bold bg-gradient-to-r from-emerald-500 to-emerald-600 bg-clip-text text-transparent">
            StockTrack
          </span>
          <span className={`text-xs font-medium hidden sm:block ${
            isDarkMode ? 'text-slate-400' : 'text-slate-500'
          }`}>
            Inventory Management
          </span>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center space-x-2 lg:space-x-4">
        {/* Theme Toggle */}
        <button
          onClick={toggleDarkMode}
          className={`relative p-2 lg:p-2.5 rounded-xl transition-all duration-200 ease-in-out transform hover:scale-105 active:scale-95 group ${
            isDarkMode
              ? 'bg-slate-800/40 text-slate-400 hover:text-amber-400 hover:bg-slate-800/80 border border-slate-700/30'
              : 'bg-slate-100/50 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 border border-slate-200/40'
          }`}
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          <div className="relative w-5 h-5">
            {/* Sun Icon */}
            <Sun 
              className={`absolute inset-0 w-5 h-5 transition-all duration-300 transform ${
                isDarkMode 
                  ? 'rotate-90 scale-0 opacity-0' 
                  : 'rotate-0 scale-100 opacity-100'
              } text-amber-500 group-hover:text-amber-600`}
            />
            {/* Moon Icon */}
            <Moon 
              className={`absolute inset-0 w-5 h-5 transition-all duration-300 transform ${
                isDarkMode 
                  ? 'rotate-0 scale-100 opacity-100' 
                  : '-rotate-90 scale-0 opacity-0'
              } ${isDarkMode ? 'text-slate-300 group-hover:text-amber-400' : 'text-slate-700 group-hover:text-emerald-600'}`}
            />
          </div>
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            className={`relative p-2 lg:p-2.5 rounded-xl transition-all duration-200 ease-in-out transform hover:scale-105 active:scale-95 ${
              isDarkMode
                ? 'bg-slate-800/40 text-slate-400 hover:text-emerald-400 hover:bg-slate-800/80 border border-slate-700/30'
                : 'bg-slate-100/50 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 border border-slate-200/40'
            }`}
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-lg animate-pulse ring-2 ring-white dark:ring-slate-900">
                {notificationCount > 9 ? '9+' : notificationCount}
              </span>
            )}
          </button>
        </div>

        {/* User Dropdown */}
        <div className="relative user-dropdown">
          <button
            onClick={toggleDropdown}
            className={`flex items-center space-x-2 lg:space-x-3 px-2 lg:px-3 py-2 rounded-xl transition-all duration-200 ease-in-out transform hover:scale-105 active:scale-95 ${
              isDarkMode
                ? 'bg-slate-800/40 hover:bg-slate-800/80 border border-slate-700/30 hover:border-slate-700/60 hover:shadow-lg'
                : 'bg-slate-100/50 hover:bg-slate-50 border border-slate-200/40 hover:border-slate-200 hover:shadow-md'
            }`}
          >
            <div className="relative">
              {user?.avatar ? (
                <Image
                  src={user.avatar}
                  alt="User Avatar"
                  width={32}
                  height={32}
                  className={`rounded-full ring-2 transition-all duration-200 ${
                    isDarkMode 
                      ? 'ring-emerald-400/30 hover:ring-emerald-400/50' 
                      : 'ring-emerald-100 hover:ring-emerald-200'
                  }`}
                />
              ) : (
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center shadow-md ring-2 ring-emerald-400/20">
                  <User className="w-4 h-4 text-white" />
                </div>
              )}
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-white dark:border-slate-900 rounded-full shadow-sm"></div>
            </div>
            <div className="hidden md:flex flex-col items-start">
              <span className={`text-sm font-semibold leading-tight ${
                isDarkMode ? 'text-slate-200' : 'text-slate-800'
              }`}>
                {user?.name || 'User'}
              </span>
              <span className={`text-xs leading-tight ${
                isDarkMode ? 'text-slate-400' : 'text-slate-500'
              }`}>
                {user?.role || 'Administrator'}
              </span>
            </div>
            <ChevronDown 
              className={`w-4 h-4 transition-transform duration-200 ${
                dropdownOpen ? 'rotate-180' : ''
              } ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}
            />
          </button>

          {/* Dropdown Menu */}
          {dropdownOpen && (
            <div className={`absolute right-0 mt-2 w-48 lg:w-52 backdrop-blur-md border rounded-2xl shadow-xl overflow-hidden ${
              isDarkMode
                ? 'bg-slate-800/95 border-slate-700/50'
                : 'bg-white/95 border-slate-200/60'
            }`}
            style={{ zIndex: 9999 }}>
              <div className="py-2">
                <div className={`px-4 py-3 border-b ${
                  isDarkMode ? 'border-slate-700/50' : 'border-slate-100'
                }`}>
                  <p className={`text-sm font-semibold ${
                    isDarkMode ? 'text-slate-200' : 'text-slate-800'
                  }`}>
                    {user?.name || 'User'}
                  </p>
                  <p className={`text-xs truncate ${
                    isDarkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}>
                    {user?.email || 'user@example.com'}
                  </p>
                </div>
                
                <button
                  className={`flex items-center w-full text-left px-4 py-2.5 text-sm font-medium transition-all duration-150 ${
                    isDarkMode
                      ? 'text-slate-300 hover:bg-emerald-900/30 hover:text-emerald-400'
                      : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-700'
                  }`}
                  onClick={() => {
                    alert('Profile clicked');
                    setDropdownOpen(false);
                  }}
                >
                  <User className="w-4 h-4 mr-3" />
                  View Profile
                </button>
                
                <div className={`border-t mt-1 pt-1 ${
                  isDarkMode ? 'border-slate-700/50' : 'border-slate-100'
                }`}>
                  <button
                    className={`flex items-center w-full text-left px-4 py-2.5 text-sm font-medium transition-all duration-150 ${
                      isDarkMode
                        ? 'text-red-400 hover:bg-red-900/30 hover:text-red-300'
                        : 'text-red-600 hover:bg-red-50 hover:text-red-700'
                    }`}
                    onClick={() => {
                      handleLogout();
                      setDropdownOpen(false);
                    }}
                  >
                    <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}