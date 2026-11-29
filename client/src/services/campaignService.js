import { SAMPLE_CAMPAIGNS } from '../data/campaigns';

const LOCAL_DONATIONS_KEY = 'tc_user_donations';

/**
 * Campaign Service
 * Provides campaign information, filtering, and donor history.
 * Easily swappable for REST / GraphQL backend when Member 3 connects API.
 */

const API_URL = import.meta.env.VITE_AUTH_API_URL || 'http://localhost:5000';

export const getAllCampaigns = async () => {
  try {
    const res = await fetch(`${API_URL}/api/campaigns`);
    if (res.ok) {
      const json = await res.json();
      if (json.data && json.data.length > 0) {
        return json.data.map(c => ({
          ...c,
          id: c.onChainId || c.id || 1
        }));
      }
    }
  } catch (err) {
    // Backend offline, fallback to sample data
  }
  return [...SAMPLE_CAMPAIGNS];
};

export const getCampaignById = async (id) => {
  const numericId = parseInt(id, 10);
  try {
    const res = await fetch(`${API_URL}/api/campaigns/${numericId}`);
    if (res.ok) {
      const json = await res.json();
      if (json.data) {
        return {
          ...json.data,
          id: json.data.onChainId || json.data.id || numericId
        };
      }
    }
  } catch (err) {
    // Fallback
  }
  const campaign = SAMPLE_CAMPAIGNS.find(c => c.id === numericId);
  return campaign || null;
};

export const getFeaturedCampaigns = async () => {
  return SAMPLE_CAMPAIGNS.slice(0, 3);
};

export const filterCampaigns = (campaigns, category = 'All', search = '') => {
  return campaigns.filter(campaign => {
    const matchesCategory = category === 'All' || campaign.category.toLowerCase() === category.toLowerCase();
    const matchesSearch = !search || 
      campaign.title.toLowerCase().includes(search.toLowerCase()) ||
      campaign.ngoName.toLowerCase().includes(search.toLowerCase()) ||
      campaign.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });
};

/**
 * Initial sample donation history for dashboard demonstration
 */
const DEFAULT_DONATION_HISTORY = [
  {
    id: "tx-sep-1001",
    campaignId: 1,
    campaignTitle: "Clean Water & Borewell Initiative for Rural Maharashtra",
    amountEth: "0.25",
    date: "2026-11-20T14:32:00Z",
    txHash: "0x89e24fa2b1093c4d5e98a123f4c9a87d0e123456789abcdef0123456789abcde",
    walletAddress: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
    status: "Confirmed",
    network: "Sepolia"
  },
  {
    id: "tx-sep-1002",
    campaignId: 2,
    campaignTitle: "Digital Classrooms & STEM Labs for Underprivileged Girls",
    amountEth: "0.50",
    date: "2026-11-14T09:15:00Z",
    txHash: "0x12c499ba34fe90d8a7c1b564e9a078b54e3398fbc982314560ea3d12f458129a",
    walletAddress: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
    status: "Confirmed",
    network: "Sepolia"
  },
  {
    id: "tx-sep-1003",
    campaignId: 5,
    campaignTitle: "Immediate Flood Disaster Relief & Food Security Kits",
    amountEth: "0.10",
    date: "2026-11-02T18:45:00Z",
    txHash: "0x7a30bfe12480998ac213409ef1215409bc321045aa7841bce9870192345610bc",
    walletAddress: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
    status: "Confirmed",
    network: "Sepolia"
  }
];

export const getDonationHistory = (userWallet = null) => {
  try {
    const stored = localStorage.getItem(LOCAL_DONATIONS_KEY);
    const customDonations = stored ? JSON.parse(stored) : [];
    const combined = [...customDonations, ...DEFAULT_DONATION_HISTORY];
    
    // Sort descending by date
    return combined.sort((a, b) => new Date(b.date) - new Date(a.date));
  } catch (e) {
    return DEFAULT_DONATION_HISTORY;
  }
};

export const saveDonationRecord = (newDonation) => {
  try {
    const stored = localStorage.getItem(LOCAL_DONATIONS_KEY);
    const list = stored ? JSON.parse(stored) : [];
    list.unshift({
      ...newDonation,
      id: `tx-sep-${Date.now()}`,
      date: new Date().toISOString(),
      status: "Confirmed",
      network: "Sepolia"
    });
    localStorage.setItem(LOCAL_DONATIONS_KEY, JSON.stringify(list));
    return true;
  } catch (e) {
    console.error('Error saving donation record:', e);
    return false;
  }
};
