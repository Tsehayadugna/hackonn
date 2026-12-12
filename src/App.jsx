import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HackathonProvider } from './context/HackathonContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ToastContainer from './components/common/ToastContainer';
import Landing from './pages/Landing';
import ExploreHackathons from './pages/ExploreHackathons';
import HackathonDetails from './pages/HackathonDetails';
import CreateHackathon from './pages/CreateHackathon';
import Dashboard from './pages/Dashboard';
import SoloArena from './pages/SoloArena';
import Profile from './pages/Profile';

export default function App() {
  return (
    <BrowserRouter>
      <HackathonProvider>
        <div className="min-h-screen flex flex-col bg-white text-ink-primary">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/hackathons" element={<ExploreHackathons />} />
              <Route path="/explore-hackathons" element={<ExploreHackathons />} />
              <Route path="/hackathons/:id" element={<HackathonDetails />} />
              <Route path="/create-hackathon" element={<CreateHackathon />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/solo-arena" element={<SoloArena />} />
              <Route path="/challenges" element={<SoloArena />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <ToastContainer />
        </div>
      </HackathonProvider>
    </BrowserRouter>
  );
}
