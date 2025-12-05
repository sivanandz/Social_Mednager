
import React, { useState } from 'react';
import { Platform } from '../types';
import { api } from '../services/api';
import { X, Shield, ChevronRight, CheckCircle2, Loader2, AlertCircle, Layout, User } from 'lucide-react';

interface IntegrationWizardProps {
  platform: Platform;
  onClose: () => void;
  onSuccess: () => void;
}

type Step = 'intro' | 'auth' | 'selection' | 'success';

const IntegrationWizard: React.FC<IntegrationWizardProps> = ({ platform, onClose, onSuccess }) => {
  const [step, setStep] = useState<Step>('intro');
  const [loading, setLoading] = useState(false);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<any>(null);

  const handleStartAuth = async () => {
    setLoading(true);
    try {
      // Simulate getting auth URL and redirecting (in a popup)
      await api.initiateAuth(platform);
      setStep('auth');
      
      // Auto-advance to profile fetch for demo purposes
      setTimeout(async () => {
        const available = await api.fetchAvailableProfiles(platform);
        setProfiles(available);
        setStep('selection');
        setLoading(false);
      }, 2000);
      
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    if (!selectedProfile) return;
    setLoading(true);
    try {
      await api.connectAccount(platform, selectedProfile);
      setStep('success');
      setTimeout(() => {
        onSuccess();
      }, 1500);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const renderIntro = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
           {getPlatformIcon(platform)}
        </div>
        <h3 className="text-xl font-bold text-white">Connect {platform}</h3>
        <p className="text-slate-400">
          Authorize Nexus to post content and analyze performance on your behalf.
        </p>
      </div>

      <div className="bg-slate-900 rounded-xl p-4 space-y-3">
        <div className="flex gap-3 text-sm text-slate-300">
          <Shield className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>We will only post content you approve.</span>
        </div>
        <div className="flex gap-3 text-sm text-slate-300">
          <Shield className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>Read-only access to analytics and comments.</span>
        </div>
        <div className="flex gap-3 text-sm text-slate-300">
          <Shield className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>You can revoke access at any time.</span>
        </div>
      </div>

      <button
        onClick={handleStartAuth}
        disabled={loading}
        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2"
      >
        {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Continue to Authorization'}
      </button>
    </div>
  );

  const renderAuth = () => (
    <div className="flex flex-col items-center justify-center h-64 space-y-4">
      <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
      <div className="text-center">
        <h3 className="text-lg font-semibold text-white">Authenticating...</h3>
        <p className="text-slate-400 text-sm">Please wait while we connect to {platform}.</p>
      </div>
    </div>
  );

  const renderSelection = () => (
    <div className="space-y-6">
       <div className="text-center">
        <h3 className="text-xl font-bold text-white">Select Account</h3>
        <p className="text-slate-400 text-sm">Which profile would you like to manage?</p>
      </div>

      <div className="space-y-3 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
        {profiles.map((p) => (
          <div
            key={p.id}
            onClick={() => setSelectedProfile(p)}
            className={`flex items-center gap-4 p-3 rounded-xl border cursor-pointer transition-all
              ${selectedProfile?.id === p.id 
                ? 'bg-indigo-600/20 border-indigo-500' 
                : 'bg-slate-800/50 border-slate-700 hover:border-slate-500'}`}
          >
            <img src={p.avatar} alt={p.name} className="w-10 h-10 rounded-full" />
            <div className="flex-1">
              <div className="font-semibold text-white">{p.name}</div>
              <div className="text-xs text-slate-400 flex items-center gap-2">
                 <span>{p.handle}</span> • <span>{formatNumber(p.followers)} followers</span>
              </div>
            </div>
            {selectedProfile?.id === p.id && <CheckCircle2 className="w-5 h-5 text-indigo-400" />}
          </div>
        ))}
      </div>

      <button
        onClick={handleConnect}
        disabled={!selectedProfile || loading}
        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2"
      >
        {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Complete Setup'}
      </button>
    </div>
  );

  const renderSuccess = () => (
    <div className="flex flex-col items-center justify-center h-64 space-y-4">
      <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center">
        <CheckCircle2 className="w-8 h-8 text-emerald-500" />
      </div>
      <div className="text-center">
        <h3 className="text-xl font-bold text-white">Successfully Connected!</h3>
        <p className="text-slate-400">You can now publish and analyze content for this account.</p>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
      <div className="bg-slate-950 border border-slate-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <span className="text-sm font-semibold text-slate-400">Integration Wizard</span>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          {step === 'intro' && renderIntro()}
          {step === 'auth' && renderAuth()}
          {step === 'selection' && renderSelection()}
          {step === 'success' && renderSuccess()}
        </div>
        
        {/* Footer Progress */}
        {step !== 'success' && (
           <div className="px-6 py-4 border-t border-slate-800 flex gap-2 justify-center">
              <div className={`h-1.5 w-8 rounded-full transition-colors ${step === 'intro' ? 'bg-indigo-500' : 'bg-slate-700'}`} />
              <div className={`h-1.5 w-8 rounded-full transition-colors ${step === 'auth' ? 'bg-indigo-500' : 'bg-slate-700'}`} />
              <div className={`h-1.5 w-8 rounded-full transition-colors ${step === 'selection' ? 'bg-indigo-500' : 'bg-slate-700'}`} />
           </div>
        )}
      </div>
    </div>
  );
};

// Helper for icons
const getPlatformIcon = (platform: Platform) => {
    // Just returning initials/text for now to avoid complexity of importing all icons again
    // In a real app, this would return the SVG component
    return <div className="text-2xl font-bold text-indigo-400">{platform[0]}</div>;
};

const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US', { notation: "compact", compactDisplay: "short" }).format(num);
};

export default IntegrationWizard;
