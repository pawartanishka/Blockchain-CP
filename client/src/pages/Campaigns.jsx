import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import CampaignCard from '../components/CampaignCard';
import DonationModal from '../components/DonationModal';
import { getAllCampaigns, filterCampaigns } from '../services/campaignService';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../context/WalletContext';
import { CAMPAIGN_CATEGORIES } from '../data/campaigns';
import { 
  Search, 
  Filter, 
  Info, 
  Sparkles, 
  AlertCircle,
  XCircle,
  PlusCircle,
  X,
  CheckCircle2
} from 'lucide-react';
import '../styles/campaigns.css';

const API_BASE = import.meta.env.VITE_AUTH_API_URL || 'http://localhost:5000';

const Campaigns = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('cat') || 'All';
  const { currentUser, authToken } = useAuth();
  const { account } = useWallet();

  const [campaigns, setCampaigns] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCampaignForDonation, setSelectedCampaignForDonation] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // New Campaign Form State
  const [newCampaign, setNewCampaign] = useState({
    title: '',
    category: 'Clean Water',
    targetAmountEth: '5.0',
    beneficiaryRegion: 'Rural Maharashtra',
    description: '',
    fullDescription: ''
  });
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createSuccess, setCreateSuccess] = useState(false);

  useEffect(() => {
    getAllCampaigns().then(setCampaigns);
  }, []);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setCreateSubmitting(true);
    try {
      const nextId = campaigns.length + 1;
      const payload = {
        onChainId: nextId,
        title: newCampaign.title,
        category: newCampaign.category,
        ngoName: currentUser?.name || 'Verified Partner NGO',
        ngoAddress: account || '0x71C283F9927918B890Cbc871928371947291498B',
        beneficiaryRegion: newCampaign.beneficiaryRegion,
        description: newCampaign.description,
        fullDescription: newCampaign.fullDescription || newCampaign.description,
        targetAmountEth: parseFloat(newCampaign.targetAmountEth) || 5.0,
        milestones: [
          { name: 'Phase 1 - Initial Execution', amountEth: (parseFloat(newCampaign.targetAmountEth) * 0.4) || 2.0, status: 'Pending' },
          { name: 'Phase 2 - Completion & Audit', amountEth: (parseFloat(newCampaign.targetAmountEth) * 0.6) || 3.0, status: 'Pending' }
        ]
      };

      await fetch(`${API_BASE}/api/campaigns`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
      });

      setCreateSuccess(true);
      setTimeout(() => {
        setCreateModalOpen(false);
        setCreateSuccess(false);
        getAllCampaigns().then(setCampaigns);
      }, 1500);
    } catch (err) {
      console.error('Error creating campaign:', err);
    } finally {
      setCreateSubmitting(false);
    }
  };

  // Sync category changes with URL query parameter
  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    if (category === 'All') {
      searchParams.delete('cat');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ cat: category });
    }
  };

  // Filtered campaigns memo
  const filteredCampaigns = useMemo(() => {
    return filterCampaigns(campaigns, selectedCategory, searchQuery);
  }, [campaigns, selectedCategory, searchQuery]);

  const handleOpenDonate = (campaign) => {
    setSelectedCampaignForDonation(campaign);
    setModalOpen(true);
  };

  const handleClearFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setSearchParams({});
  };

  return (
    <div>
      {/* Campaigns Header & Filters */}
      <section className="campaigns-header-section">
        <div className="container">
          {/* Identified sample data banner per requirements */}
          <div className="info-notice">
            <Info size={20} color="var(--primary-700)" style={{ flexShrink: 0 }} />
            <div>
              <strong>Demonstration Dataset Notice:</strong> The campaigns displayed below are realistic sample 
              campaigns curated for Member 1 frontend and MetaMask testing. When Member 3 integrates the backend database 
              and Member 2 deploys smart contract events, this page will dynamically query on-chain campaigns.
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
            <div style={{ maxWidth: '720px' }}>
              <span className="section-tag">Decentralized Initiatives</span>
              <h1 style={{ fontSize: 'clamp(2rem, 3.2vw, 2.75rem)', marginBottom: '0.75rem' }}>
                Explore Transparent Campaigns
              </h1>
              <p style={{ color: 'var(--navy-600)', fontSize: '1.05rem' }}>
                Support audited community projects. Every campaign features milestone escrow and cryptographic proof of impact.
              </p>
            </div>

            <button
              onClick={() => setCreateModalOpen(true)}
              className="btn btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <PlusCircle size={18} />
              <span>Launch New Campaign</span>
            </button>
          </div>

          {/* Filter and Search Bar */}
          <div className="filter-bar-container">
            {/* Search Input */}
            <div className="search-input-wrapper">
              <Search size={18} className="search-icon" />
              <input
                type="text"
                className="form-input"
                placeholder="Search by campaign title, NGO, or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Category Pills */}
            <div className="category-pill-group">
              {CAMPAIGN_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={`category-pill ${selectedCategory === category ? 'active' : ''}`}
                  onClick={() => handleCategorySelect(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Campaigns Grid Section */}
      <section className="campaigns-listing-section">
        <div className="container">
          {/* Results Summary Bar */}
          <div className="results-count-bar">
            <span>
              Showing <strong>{filteredCampaigns.length}</strong> campaigns
              {selectedCategory !== 'All' && <span> in <strong>{selectedCategory}</strong></span>}
              {searchQuery && <span> matching "<strong>{searchQuery}</strong>"</span>}
            </span>

            {(selectedCategory !== 'All' || searchQuery) && (
              <button
                onClick={handleClearFilters}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary-700)',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem'
                }}
              >
                <XCircle size={15} />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          {/* Grid or Empty State */}
          {filteredCampaigns.length > 0 ? (
            <div className="campaign-grid">
              {filteredCampaigns.map((campaign) => (
                <CampaignCard
                  key={campaign.id}
                  campaign={campaign}
                  onDonateClick={handleOpenDonate}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state-card">
              <AlertCircle size={48} color="var(--navy-400)" style={{ margin: '0 auto 1rem' }} />
              <h3 style={{ marginBottom: '0.5rem' }}>No Campaigns Found</h3>
              <p style={{ color: 'var(--navy-600)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
                We couldn't find any campaigns matching your search criteria. Try selecting another category or clearing your search.
              </p>
              <button onClick={handleClearFilters} className="btn btn-outline-green btn-sm">
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Donation Modal */}
      <DonationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        campaign={selectedCampaignForDonation}
      />

      {/* Launch Campaign Modal */}
      {createModalOpen && (
        <div className="modal-backdrop" onClick={() => setCreateModalOpen(false)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '580px' }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--primary-100)', color: 'var(--primary-800)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <PlusCircle size={20} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.15rem', color: 'var(--navy-900)' }}>Launch Milestone Campaign</h3>
                  <span style={{ fontSize: '0.78rem', color: 'var(--navy-500)' }}>Sepolia Smart Contract Escrow</span>
                </div>
              </div>
              <button onClick={() => setCreateModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--navy-400)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit}>
              <div className="modal-body" style={{ gap: '1rem' }}>
                {createSuccess && (
                  <div className="status-box success">
                    <CheckCircle2 size={28} color="var(--primary-600)" />
                    <div>
                      <strong>Campaign Created Successfully!</strong>
                      <p style={{ margin: 0, fontSize: '0.85rem' }}>Synchronizing with database and ledger...</p>
                    </div>
                  </div>
                )}

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Campaign Title</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    placeholder="e.g. Solar Borewell for Drought Region"
                    value={newCampaign.title}
                    onChange={(e) => setNewCampaign({ ...newCampaign, title: e.target.value })}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Category</label>
                    <select
                      className="form-select"
                      value={newCampaign.category}
                      onChange={(e) => setNewCampaign({ ...newCampaign, category: e.target.value })}
                    >
                      {CAMPAIGN_CATEGORIES.filter(c => c !== 'All').map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Target Funding (ETH)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      required
                      className="form-input"
                      value={newCampaign.targetAmountEth}
                      onChange={(e) => setNewCampaign({ ...newCampaign, targetAmountEth: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Beneficiary Region / Area</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    placeholder="e.g. Satara District, Maharashtra"
                    value={newCampaign.beneficiaryRegion}
                    onChange={(e) => setNewCampaign({ ...newCampaign, beneficiaryRegion: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Short Description</label>
                  <textarea
                    rows={2}
                    required
                    className="form-textarea"
                    placeholder="Summary of the campaign goals..."
                    value={newCampaign.description}
                    onChange={(e) => setNewCampaign({ ...newCampaign, description: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setCreateModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={createSubmitting}>
                  <span>{createSubmitting ? 'Creating...' : 'Publish Campaign'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Campaigns;
