import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import ARIntro from './components/ARIntro';
import ChatBot from './components/ChatBot';
import ProfileSelection from './pages/ProfileSelection';
import Recruiter from './pages/Recruiter';
import Developer from './pages/Developer';
import Stalker from './pages/Stalker';
import Adventurer from './pages/Adventurer';

export default function App() {
  // Show intro only on first load per browser session (not on navigation)
  const [showIntro, setShowIntro] = useState(() => {
    return !localStorage.getItem('ar_intro_shown');
  });

  useEffect(() => {
    if (showIntro) {
      // localStorage.setItem('ar_intro_shown', '1');
    }
  }, [showIntro]);

  useEffect(() => {
    if (sessionStorage.getItem('portfolio_visit_sent')) return;
    const openedAt = Date.now();
    const timer = setTimeout(() => {
      sessionStorage.setItem('portfolio_visit_sent', '1');
      fetch('/api/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: window.location.pathname, stayedMs: Date.now() - openedAt }),
      }).catch(() => {});
    }, 10_000);
    return () => clearTimeout(timer);
  }, []);

  const handleIntroComplete = () => {
    setShowIntro(false);
  };

  return (
    <>
      {showIntro && <ARIntro onComplete={handleIntroComplete} />}
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ProfileSelection />} />
          <Route path="/recruiter" element={<Recruiter />} />
          <Route path="/developer" element={<Developer />} />
          <Route path="/stalker" element={<Stalker />} />
          <Route path="/adventurer" element={<Adventurer />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        {!showIntro && <ChatBot />}
      </BrowserRouter>
      <Analytics />
    </>
  );
}
