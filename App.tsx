
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ContentStudio from './pages/ContentStudio';
import Connections from './pages/Connections';
import BrandKit from './pages/BrandKit';
import Calendar from './pages/Calendar'; // Import new Calendar page
import { BrandProfile } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Initialize Default Brand Profile
  const [brandProfile, setBrandProfile] = useState<BrandProfile>({
    name: 'Nexus Tech',
    voice: 'Innovative, professional yet accessible, and forward-thinking.',
    audience: 'Tech enthusiasts, developers, and startup founders.',
    keywords: 'AI, Future of Work, Automation, Scalability',
    instructions: 'Use minimal emojis (max 1 per post). Keep paragraphs short. Avoid buzzwords like "synergy".',
    colors: {
        primary: '#6366f1', // Indigo
        secondary: '#0f172a' // Slate
    }
  });

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'studio':
        return <ContentStudio brandProfile={brandProfile} />;
      case 'brand':
        return <BrandKit brandProfile={brandProfile} setBrandProfile={setBrandProfile} setActiveTab={setActiveTab} />;
      case 'accounts':
        return <Connections />;
      case 'calendar':
        return <Calendar />; // Use the new Calendar component
      case 'analytics':
        return (
             <div className="flex flex-col items-center justify-center h-screen text-slate-500">
                <h2 className="text-2xl font-bold text-white mb-2">Deep Analytics</h2>
                <p>Detailed breakdown features coming soon.</p>
            </div>
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex text-slate-200 font-sans selection:bg-indigo-500/30">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 ml-20 lg:ml-64 min-h-screen transition-all duration-300">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
