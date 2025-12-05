
import { Platform, SocialAccount, ConnectionStatus, PostDraft } from '../types';

// Simulate database delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock Data Storage Keys
const STORAGE_KEY_ACCOUNTS = 'nexus_social_accounts';

// Helper to get accounts from local storage
const getStoredAccounts = (): SocialAccount[] => {
  const data = localStorage.getItem(STORAGE_KEY_ACCOUNTS);
  return data ? JSON.parse(data) : [];
};

// Helper to save
const saveStoredAccounts = (accounts: SocialAccount[]) => {
  localStorage.setItem(STORAGE_KEY_ACCOUNTS, JSON.stringify(accounts));
};

export const api = {
  /**
   * Fetch all connected accounts
   */
  getAccounts: async (): Promise<SocialAccount[]> => {
    await delay(600); // Simulate network latency
    return getStoredAccounts();
  },

  /**
   * Simulate the initiation of an OAuth flow
   * Returns a redirect URL (mocked)
   */
  initiateAuth: async (platform: Platform): Promise<string> => {
    await delay(800);
    return `https://${platform.toLowerCase().replace(/\s/g, '')}.com/oauth/authorize?client_id=nexus_social`;
  },

  /**
   * Simulate fetching available pages/profiles after OAuth
   * This would typically happen after the redirect callback
   */
  fetchAvailableProfiles: async (platform: Platform): Promise<any[]> => {
    await delay(1500); // Simulate API call to provider

    // Mock data based on platform
    switch (platform) {
      case Platform.FACEBOOK:
      case Platform.INSTAGRAM:
        return [
          { id: 'pg_1', name: 'Nexus Tech Official', handle: '@nexustech', followers: 120500, avatar: 'https://ui-avatars.com/api/?name=Nexus+Tech&background=6366f1&color=fff' },
          { id: 'pg_2', name: 'Nexus Careers', handle: '@nexus_careers', followers: 5400, avatar: 'https://ui-avatars.com/api/?name=Nexus+Careers&background=ec4899&color=fff' },
        ];
      case Platform.LINKEDIN:
        return [
          { id: 'li_1', name: 'Nexus Tech Inc.', type: 'Company Page', handle: 'nexus-tech-inc', followers: 45000, avatar: 'https://ui-avatars.com/api/?name=NT&background=0077b5&color=fff' },
          { id: 'li_2', name: 'John Doe (CEO)', type: 'Personal Profile', handle: 'johndoe', followers: 1200, avatar: 'https://ui-avatars.com/api/?name=JD&background=cbd5e1&color=334155' },
        ];
      default:
        return [
           { id: 'gen_1', name: 'Nexus Tech', handle: '@nexustech', followers: 1000, avatar: 'https://ui-avatars.com/api/?name=Nexus&background=random&color=fff' }
        ];
    }
  },

  /**
   * Finalize connection and save to "database"
   */
  connectAccount: async (platform: Platform, profileData: any): Promise<SocialAccount> => {
    await delay(1000);
    
    const newAccount: SocialAccount = {
      id: `acc_${Date.now()}`,
      platform,
      name: profileData.name,
      handle: profileData.handle,
      avatar: profileData.avatar,
      status: 'connected',
      followersCount: profileData.followers,
      lastSync: new Date().toISOString(),
      metadata: {
        pageId: profileData.id,
        scopes: ['read_insights', 'publish_content']
      }
    };

    const accounts = getStoredAccounts();
    // Remove existing of same platform for this demo (or allow multiples)
    const filtered = accounts.filter(a => a.platform !== platform || (a.platform === platform && a.handle !== newAccount.handle));
    filtered.push(newAccount);
    
    saveStoredAccounts(filtered);
    return newAccount;
  },

  /**
   * Disconnect an account
   */
  disconnectAccount: async (accountId: string): Promise<void> => {
    await delay(500);
    const accounts = getStoredAccounts();
    const updated = accounts.filter(a => a.id !== accountId);
    saveStoredAccounts(updated);
  },

  /**
   * Get Scheduled Posts for Calendar
   */
  getScheduledPosts: async (): Promise<PostDraft[]> => {
    await delay(800);
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();

    // Mock posts distributed around the current month
    return [
      {
        id: '1',
        topic: 'New Product Launch Teaser',
        content: { [Platform.TWITTER]: { text: 'Big news coming soon! #Launch' }, [Platform.LINKEDIN]: { text: 'We are excited to announce...' } },
        scheduledDate: new Date(year, month, 5, 10, 0),
        status: 'published'
      },
      {
        id: '2',
        topic: 'Weekly Team Spotlight',
        content: { [Platform.INSTAGRAM]: { text: 'Meet the team behind the magic.' } },
        scheduledDate: new Date(year, month, 12, 14, 30),
        status: 'scheduled'
      },
      {
        id: '3',
        topic: 'Industry Insights Blog Share',
        content: { [Platform.LINKEDIN]: { text: '5 trends shaping 2024.' }, [Platform.TWITTER]: { text: 'Read our latest blog.' } },
        scheduledDate: new Date(year, month, 15, 9, 0),
        status: 'scheduled'
      },
      {
        id: '4',
        topic: 'Customer Success Story',
        content: { [Platform.FACEBOOK]: { text: 'See how X used Nexus.' } },
        scheduledDate: new Date(year, month, 22, 11, 0),
        status: 'draft'
      },
      {
         id: '5',
         topic: 'End of Month Promo',
         content: { [Platform.INSTAGRAM]: { text: 'Last chance!' } },
         scheduledDate: new Date(year, month, 28, 16, 0),
         status: 'draft'
      }
    ];
  },

  /**
   * Mock Google Calendar Connection
   */
  connectGoogleCalendar: async (): Promise<boolean> => {
    await delay(2000); // Simulate OAuth popup and token exchange
    return true;
  },

  /**
   * Mock Google Calendar Events
   */
  getGoogleCalendarEvents: async (): Promise<any[]> => {
    await delay(500);
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    
    return [
      { id: 'g1', title: 'Product Team Sync', date: new Date(year, month, 8, 10, 0), type: 'meeting' },
      { id: 'g2', title: 'Marketing Strategy Review', date: new Date(year, month, 15, 14, 0), type: 'meeting' },
      { id: 'g3', title: 'Company Holiday', date: new Date(year, month, 25, 0, 0), type: 'holiday' },
      { id: 'g4', title: 'Design Sprint', date: new Date(year, month, 20, 11, 0), type: 'meeting' },
    ];
  }
};
