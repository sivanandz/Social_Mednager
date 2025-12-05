
import React, { useState, useEffect } from 'react';
import { Platform, SocialAccount } from '../types';
import { api } from '../services/api';
import IntegrationWizard from '../components/IntegrationWizard';
import { Plus, Trash2, RefreshCw, CheckCircle2, AlertCircle, ExternalLink, Globe } from 'lucide-react';

const Connections: React.FC = () => {
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [wizardPlatform, setWizardPlatform] = useState<Platform | null>(null);

  const fetchAccounts = async () => {
    setIsLoading(true);
    try {
      const data = await api.getAccounts();
      setAccounts(data);
    } catch (e) {
      console.error("Failed to load accounts", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleDisconnect = async (id: string) => {
    if (window.confirm("Are you sure you want to disconnect this account?")) {
        await api.disconnectAccount(id);
        fetchAccounts();
    }
  };

  const platforms = [
    { id: Platform.INSTAGRAM, color: 'bg-gradient-to-tr from-yellow-400 to-purple-600', label: 'Instagram', description: 'Post Reels, Stories & Posts' },
    { id: Platform.LINKEDIN, color: 'bg-[#0077b5]', label: 'LinkedIn', description: 'Company Pages & Personal Profiles' },
    { id: Platform.TWITTER, color: 'bg-slate-700', label: 'X (Twitter)', description: 'Tweets & Threads' },
    { id: Platform.FACEBOOK, color: 'bg-[#1877F2]', label: 'Facebook', description: 'Page Management' },
    { id: Platform.BLUESKY, color: 'bg-[#0085ff]', label: 'Bluesky', description: 'Decentralized Social' },
  ];

  const getConnectedAccount = (platform: Platform) => accounts.find(a => a.platform === platform);

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto">
      {wizardPlatform && (
        <IntegrationWizard 
            platform={wizardPlatform} 
            onClose={() => setWizardPlatform(null)}
            onSuccess={() => {
                setWizardPlatform(null);
                fetchAccounts();
            }}
        />
      )}

      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h1 className="text-3xl font-bold text-white mb-2">Integrations</h1>
           <p className="text-slate-400">Manage your social media connections and API configurations.</p>
        </div>
        <button 
            onClick={fetchAccounts}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors text-sm font-medium"
        >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {/* Active Connections Grid */}
      <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Active Connections
      </h2>
      
      {accounts.length === 0 && !isLoading ? (
        <div className="bg-slate-800/30 border border-slate-800 rounded-xl p-8 text-center mb-10">
            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-slate-500" />
            </div>
            <h3 className="text-white font-medium mb-1">No accounts connected</h3>
            <p className="text-slate-500 text-sm mb-4">Connect a platform below to start generating content.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
            {accounts.map(account => (
                <div key={account.id} className="bg-slate-800/50 border border-slate-700 p-5 rounded-xl group relative overflow-hidden">
                    <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <img src={account.avatar} alt={account.name} className="w-12 h-12 rounded-full border-2 border-slate-700" />
                            <div>
                                <h3 className="font-bold text-white leading-tight">{account.name}</h3>
                                <div className="text-xs text-slate-400 flex items-center gap-1">
                                    {account.platform}
                                </div>
                            </div>
                        </div>
                        <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-slate-500 border-t border-slate-700/50 pt-3 mt-2">
                        <span>{account.handle}</span>
                        <button 
                            onClick={() => handleDisconnect(account.id)}
                            className="text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1"
                        >
                            <Trash2 className="w-3 h-3" /> Disconnect
                        </button>
                    </div>
                </div>
            ))}
        </div>
      )}

      {/* Available Integrations */}
      <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <Plus className="w-5 h-5 text-indigo-400" /> Add Integration
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {platforms.map((p) => {
            const isConnected = accounts.some(a => a.platform === p.id);
            // Don't hide connected ones, just disable or change UI if you want multi-account support
            // For now we allow multiple accounts per platform
            
            return (
                <div key={p.id} className="bg-slate-900 border border-slate-800 p-5 rounded-xl flex items-center justify-between hover:border-slate-700 transition-colors">
                    <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl ${p.color} flex items-center justify-center text-white font-bold shadow-lg`}>
                            {p.label[0]}
                        </div>
                        <div>
                            <h3 className="text-white font-semibold text-lg">{p.label}</h3>
                            <p className="text-slate-500 text-sm">{p.description}</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => setWizardPlatform(p.id)}
                        className="px-4 py-2 bg-white text-slate-950 hover:bg-slate-200 rounded-lg font-bold text-sm transition-colors shadow-lg shadow-white/5"
                    >
                        Connect
                    </button>
                </div>
            );
        })}
      </div>

      <div className="mt-8 bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-xl flex items-start gap-3">
        <AlertCircle className="text-indigo-400 w-5 h-5 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-indigo-200">
            <strong>Production Mode:</strong> The Integration Wizard simulates a real OAuth 2.0 flow. In a real deployment, the backend service would handle the secure token exchange and store refresh tokens in an encrypted database.
        </div>
      </div>
    </div>
  );
};

export default Connections;
