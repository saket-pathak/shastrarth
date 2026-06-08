import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import TopicsPage from './pages/TopicsPage';
import DebateRoomPage from './pages/DebateRoomPage';
import ProfilePage from './pages/ProfilePage';
import LeaderboardPage from './pages/LeaderboardPage';
import AiGeneratePage from './pages/AiGeneratePage';
import ActivityPage from './pages/ActivityPage';
import UserDashboard from './components/dashboard/UserDashboard';
import Dashboard from './components/dashboard/Dashboard';
import useAuth from './hooks/useAuth';
import useDebate from './hooks/useDebate';

export default function AppRoutes() {
  const { user } = useAuth();
  const { debates } = useDebate();

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/topics" element={<TopicsPage />} />
      <Route path="/debates/:id" element={<DebateRoomPage />} />
      <Route path="/leaderboard" element={<LeaderboardPage />} />
      <Route path="/ai-generate" element={<AiGeneratePage />} />
      <Route path="/activity" element={<ActivityPage />} />
      
      {/* Dashboard handles private vs public overview */}
      <Route path="/dashboard" element={
        user ? <UserDashboard user={user} /> : <Dashboard debates={debates} />
      } />
      <Route path="/profile" element={
        user ? <ProfilePage /> : <Navigate to="/login" replace />
      } />

      {/* Fallback redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
