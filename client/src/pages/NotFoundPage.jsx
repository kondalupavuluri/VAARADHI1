import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, Sprout } from 'lucide-react';

const NotFoundPage = () => {
  const navigate = useNavigate();
  const { role, isAuthenticated } = useAuth();

  const handleHome = () => {
    if (!isAuthenticated) navigate('/');
    else navigate(role === 'farmer' ? '/farmer' : '/labor');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-gradient-to-br from-leaf-50 to-white">
      <div className="text-center max-w-sm">
        <div className="w-20 h-20 bg-leaf-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <Sprout className="w-10 h-10 text-leaf-500" />
        </div>
        <h1 className="text-6xl font-black text-gray-200 mb-2">404</h1>
        <h2 className="text-xl font-black text-gray-800 mb-2">Page Not Found</h2>
        <p className="text-gray-500 text-sm mb-6">
          Looks like this field is empty. The page you're looking for doesn't exist.
        </p>
        <button onClick={handleHome} className="btn-primary flex items-center gap-2 mx-auto">
          <Home className="w-4 h-4" /> Back to Home
        </button>
      </div>
    </div>
  );
};

export default NotFoundPage;
