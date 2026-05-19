import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import NotificationToast from './components/NotificationToast';
import GroupSidebar from './components/GroupSidebar';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import NotesPage from './pages/NotesPage';
import RemindersPage from './pages/RemindersPage';
import GroupPage from './pages/GroupPage';
import useThemeStore from './store/themeStore';


function AppLayout() {
  return (
    <div className="min-h-screen" style={{background:'var(--bg)'}}>
      <Navbar />
      <div className="flex pt-16">
        {/* Left sidebar — groups */}
        <div className="hidden lg:flex w-56 flex-shrink-0 sticky top-16 h-[calc(100vh-4rem)]
                        overflow-y-auto px-3 py-6"
             style={{borderRight:'1px solid var(--border)', background:'var(--surface)'}}>
          <GroupSidebar />
        </div>
        {/* Main */}
        <main className="flex-1 min-w-0">
          <Routes>
            <Route path="dashboard"  element={<DashboardPage />} />
            <Route path="notes"      element={<NotesPage />} />
            <Route path="reminders"  element={<RemindersPage />} />
            <Route path="groups/:id" element={<GroupPage />} />
            <Route path="*"          element={<Navigate to="dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const initTheme = useThemeStore((s) => s.initTheme);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/*" element={<AppLayout />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <NotificationToast />
    </BrowserRouter>
  );
}
