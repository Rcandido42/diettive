import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Utensils, History, UserCircle, Activity } from 'lucide-react';
import { useState } from 'react';
import { AuthModal } from './AuthModal';

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-brand-50 dark:bg-gray-900 flex flex-col font-sans transition-colors duration-200">
      <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2 text-brand-500 hover:text-brand-600 transition-colors">
            <Utensils className="w-8 h-8" />
            <span className="text-2xl font-serif font-bold text-gray-900 dark:text-white">Diettive</span>
          </Link>
          
          <nav className="hidden md:flex space-x-8">
            <Link to="/" className={`flex items-center space-x-1 ${location.pathname === '/' ? 'text-brand-500 font-medium' : 'text-gray-600 dark:text-gray-300 hover:text-brand-500'}`}>
              <span>Analisar</span>
            </Link>
            <Link to="/recommendations" className={`flex items-center space-x-1 ${location.pathname === '/recommendations' ? 'text-brand-500 font-medium' : 'text-gray-600 dark:text-gray-300 hover:text-brand-500'}`}>
              <Activity className="w-4 h-4" />
              <span>Dieta</span>
            </Link>
            {user && (
              <Link to="/history" className={`flex items-center space-x-1 ${location.pathname === '/history' ? 'text-brand-500 font-medium' : 'text-gray-600 dark:text-gray-300 hover:text-brand-500'}`}>
                <History className="w-4 h-4" />
                <span>Histórico</span>
              </Link>
            )}
          </nav>

          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <Link to="/profile" className="text-gray-600 dark:text-gray-300 hover:text-brand-500 transition-colors">
                  <UserCircle className="w-6 h-6" />
                </Link>
                <button onClick={signOut} className="text-sm font-medium text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                  Sair
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setIsAuthModalOpen(true)}
                className="bg-brand-500 hover:bg-brand-600 text-white px-4 py-2 rounded-full font-medium transition-colors shadow-sm"
              >
                Entrar / Registar
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-5xl mx-auto w-full px-4 py-8">
        {children}
      </main>

      <footer className="bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 py-8 text-center text-gray-500 dark:text-gray-400">
        <p className="font-serif italic">&copy; {new Date().getFullYear()} Diettive. O seu parceiro nutricional inteligente.</p>
      </footer>

      {isAuthModalOpen && <AuthModal onClose={() => setIsAuthModalOpen(false)} />}
    </div>
  );
};
