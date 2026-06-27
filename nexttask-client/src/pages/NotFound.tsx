import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import { Compass } from 'lucide-react';

export const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-4 md:py-24 max-w-md mx-auto">
      <div className="p-4 bg-blue-50 dark:bg-zinc-900 border border-blue-100 dark:border-zinc-800 text-blue-600 dark:text-blue-400 rounded-3xl mb-6 animate-spin duration-3000">
        <Compass size={48} className="stroke-[1.5]" />
      </div>
      
      <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-3 tracking-tight">
        404 - Page Not Found
      </h2>
      
      <p className="text-sm text-gray-500 dark:text-zinc-400 mb-8 leading-relaxed">
        Oops! The page you are looking for doesn't exist, was removed, or had its name changed. Let's get you back on track.
      </p>
      
      <Button
        variant="primary"
        size="md"
        onClick={() => navigate('/')}
        className="px-6 py-2.5 shadow-md shadow-blue-500/10"
      >
        Return to Dashboard
      </Button>
    </div>
  );
};

export default NotFound;
