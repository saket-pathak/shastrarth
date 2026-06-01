import React from 'react';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import Footer from './components/layout/Footer';
import AppRoutes from './router';
import { AuthProvider } from './context/AuthContext';
import { DebateProvider } from './context/DebateContext';
import useAuth from './hooks/useAuth';
import './styles/global.css';

function MainLayout() {
  const { user, logout } = useAuth();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar user={user} onLogout={logout} />
      
      <div className="app-container" style={{ display: 'flex', flex: 1 }}>
        <Sidebar />
        
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 'calc(100vh - 69px)' }}>
          <main className="main-content" style={{ flex: 1, padding: '32px' }}>
            <AppRoutes />
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DebateProvider>
        <MainLayout />
      </DebateProvider>
    </AuthProvider>
  );
}
