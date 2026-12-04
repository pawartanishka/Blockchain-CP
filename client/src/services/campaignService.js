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

export const getDonationHistory = () => {
  try {
    const stored = localStorage.getItem(LOCAL_DONATIONS_KEY);
    const customDonations = stored ? JSON.parse(stored) : [];
    return customDonations.sort((a, b) => new Date(b.date) - new Date(a.date));
  } catch (e) {
    return [];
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
