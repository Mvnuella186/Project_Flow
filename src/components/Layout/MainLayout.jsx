import { Fragment, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/firebase';
import {
  HomeIcon,
  FolderIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline';

export default function MainLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await authService.logout();
    navigate('/login');
  };

  const navigation = [
    { name: 'Tableau de bord', href: '/dashboard', icon: HomeIcon },
    { name: 'Projets', href: '/projects', icon: FolderIcon },
  ];

  return (
    <div className="h-screen flex overflow-hidden bg-gray-100">
      {/* Sidebar mobile */}
      <Transition.Root show={sidebarOpen} as={Fragment}>
        <Dialog as="div" className="fixed inset-0 flex z-40 md:hidden" onClose={setSidebarOpen}>
          <Transition.Child
            as={Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <Dialog.Overlay className="fixed inset-0 bg-gray-600 bg-opacity-75" />
          </Transition.Child>

          <Transition.Child
            as={Fragment}
            enter="transition ease-in-out duration-300 transform"
            enterFrom="-translate-x-full"
            enterTo="translate-x-0"
            leave="transition ease-in-out duration-300 transform"
            leaveFrom="translate-x-0"
            leaveTo="-translate-x-full"
          >
            <div className="relative flex-1 flex flex-col max-w-xs w-full bg-warning bg-opacity-75">
              <div className="absolute top-0 right-0 -mr-12 pt-2">
                <button
                  className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                  onClick={() => setSidebarOpen(false)}
                >
                  <XMarkIcon className="h-6 w-6 text-white" />
                </button>
              </div>
              <SidebarContent navigation={navigation} currentPath={location.pathname} onLogout={handleLogout} user={user} />
            </div>
          </Transition.Child>
        </Dialog>
      </Transition.Root>

      {/* Sidebar desktop */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64">
          <div className="flex flex-col h-0 flex-1 bg-warning bg-opacity-75">
            <SidebarContent navigation={navigation} currentPath={location.pathname} onLogout={handleLogout} user={user} />
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        <div className="md:hidden pl-1 pt-1 sm:pl-3 sm:pt-3">
          <button
            className="-ml-0.5 -mt-0.5 h-12 w-12 inline-flex items-center justify-center rounded-md text-gray-500 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-yellow-500"
            onClick={() => setSidebarOpen(true)}
          >
            <Bars3Icon className="h-6 w-6" />
          </button>
        </div>

        <main className="flex-1 relative overflow-y-auto focus:outline-none bg-gray-100">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function SidebarContent({ navigation, currentPath, onLogout, user }) {
  const displayName = user?.email ? user.email.split('@')[0] : 'Utilisateur';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto justify-between">
      <div>
        {/* Logo */}
        <div className="flex items-center flex-shrink-0 px-4 mb-6">
          <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center mr-3 shadow-md">
            <span className="text-warning font-black text-lg" style={{ color: '#b8860b' }}>PF</span>
          </div>
          <h1 className="text-white text-xl font-bold tracking-tight">ProjectFlow</h1>
        </div>

        {/* Profil utilisateur */}
        {user && (
          <div className="px-4 py-3 mb-6 mx-2 bg-white bg-opacity-20 rounded-lg border border-white border-opacity-30 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-warning font-bold">
              {initial}
            </div>
            <div className="overflow-hidden">
              <div className="text-white font-bold text-sm truncate">{displayName}</div>
              <div className="text-white font-medium text-xs opacity-80 tracking-wider uppercase mt-0.5">
                {user.email}
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="px-2 space-y-1">
          {navigation.map((item) => {
            const isActive = currentPath === item.href;
            return (
              <a
                key={item.name}
                href={item.href}
                className={`
                  group flex items-center px-3 py-2.5 text-sm font-semibold rounded-lg transition-all duration-150
                  ${isActive
                    ? 'bg-white text-warning shadow-md'
                    : 'text-white hover:bg-white hover:bg-opacity-20'
                  }
                `}
              >
                <item.icon className={`mr-3 h-5 w-5 ${isActive ? 'text-warning' : 'text-white group-hover:text-white'}`} />
                {item.name}
              </a>
            );
          })}
        </nav>
      </div>

      {/* Déconnexion */}
      <div className="flex-shrink-0 flex border-t border-white border-opacity-30 p-4">
        <button
          onClick={onLogout}
          className="flex items-center text-white hover:text-white font-semibold text-sm w-full transition-colors opacity-80 hover:opacity-100"
        >
          <ArrowRightOnRectangleIcon className="mr-3 h-5 w-5 text-white" />
          Déconnexion
        </button>
      </div>
    </div>
  );
}