import React, { useState, useEffect } from 'react';
import { Toaster } from './components/ui/sonner';
import Dashboard from './pages/Dashboard';
import HabitList from './components/habits/HabitList';
import Statistics from './components/statistics/Statistics';
import Insights from './components/insights/Insights';
import WorkoutGuide from './components/workout/WorkoutGuide';
import Navigation from './components/layout/Navigation';
import Hero from './components/layout/Hero';
import { ThemeProvider } from './context/ThemeContext';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [showHero, setShowHero] = useState(true);

  useEffect(() => {
    // Check if user has visited before
    const hasVisited = localStorage.getItem('hasVisited');
    if (hasVisited) {
      setShowHero(false);
    }
  }, []);

  const handleGetStarted = () => {
    localStorage.setItem('hasVisited', 'true');
    setShowHero(false);
  };

  if (showHero) {
    return (
      <ThemeProvider>
        <div className="min-h-screen">
          <Hero onGetStarted={handleGetStarted} />
          <Toaster />
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background">
        <Navigation currentView={currentView} setCurrentView={setCurrentView} />
        
        <main className="pb-20">
          {currentView === 'dashboard' && <Dashboard />}
          {currentView === 'habits' && <HabitList />}
          {currentView === 'statistics' && <Statistics />}
          {currentView === 'insights' && <Insights />}
          {currentView === 'workout' && <WorkoutGuide />}
        </main>

        <Toaster />
      </div>
    </ThemeProvider>
  );
}

export default App;
