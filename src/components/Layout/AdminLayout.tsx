import { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useAppStore } from '@/store/useAppStore';
import { ToastContainer } from '@/components/Toast';

export function AdminLayout() {
  const navigate = useNavigate();
  const currentRole = useAppStore((s) => s.currentRole);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!currentRole) {
      navigate('/');
    }
  }, [currentRole, navigate]);

  const handleToggleSidebar = () => {
    if (window.innerWidth < 1024) {
      setMobileMenuOpen(!mobileMenuOpen);
    } else {
      setSidebarCollapsed(!sidebarCollapsed);
    }
  };

  const handleCloseMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <div className="flex h-screen bg-warm-50 overflow-hidden">
      <div
        className={`fixed inset-y-0 left-0 z-40 lg:relative lg:z-0 transition-transform duration-300 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <Sidebar collapsed={sidebarCollapsed} onClose={handleCloseMobileMenu} />
      </div>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-warm-900/30 z-30 lg:hidden"
          onClick={handleCloseMobileMenu}
        />
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onToggleSidebar={handleToggleSidebar}
          sidebarCollapsed={sidebarCollapsed}
          mobileMenuOpen={mobileMenuOpen}
          onCloseMobileMenu={handleCloseMobileMenu}
        />
        <main className="flex-1 overflow-auto p-4 lg:p-6 scrollbar-thin">
          <Outlet />
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}
