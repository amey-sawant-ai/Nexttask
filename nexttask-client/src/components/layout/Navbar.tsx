import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Sun, Moon, CheckSquare, LogOut } from 'lucide-react';
import Button from '../common/Button';

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  // Get initials for profile avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand/Logo */}
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-blue-600 text-white rounded-lg shadow-md shadow-blue-500/10">
            <CheckSquare className="h-5 w-5 stroke-[2.5]" />
          </div>
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            NextTask
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            className="p-2.5 rounded-xl border border-gray-200 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-900 transition-colors"
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            aria-label="Theme toggle"
          >
            {theme === 'light' ? (
              <Moon className="h-4.5 w-4.5 text-zinc-600" />
            ) : (
              <Sun className="h-4.5 w-4.5 text-amber-400" />
            )}
          </Button>

          {/* User Profile / Logout */}
          {user && (
            <div className="flex items-center gap-3 pl-3 border-l border-gray-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 text-white flex items-center justify-center text-xs font-bold shadow-sm shadow-blue-500/10">
                  {getInitials(user.name)}
                </div>
                <span className="hidden md:inline text-sm font-semibold text-gray-700 dark:text-zinc-300">
                  {user.name}
                </span>
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="p-2.5 rounded-xl border border-gray-250 dark:border-zinc-800 text-gray-500 hover:text-red-500 dark:hover:text-rose-400 hover:bg-gray-50 dark:hover:bg-zinc-900"
                title="Log Out"
                aria-label="Log Out"
              >
                <LogOut size={16} />
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
