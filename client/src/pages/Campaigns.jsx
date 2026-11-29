import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import CampaignCard from '../components/CampaignCard';
import DonationModal from '../components/DonationModal';
import { getAllCampaigns, filterCampaigns } from '../services/campaignService';
import { CAMPAIGN_CATEGORIES } from '../data/campaigns';
import { 
  Search, 
  Filter, 
  Info, 
  Sparkles, 
  AlertCircle,
  XCircle
} from 'lucide-react';
import '../styles/campaigns.css';

const Campaigns = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('cat') || 'All';

  const [campaigns, setCampaigns] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCampaignForDonation, setSelectedCampaignForDonation] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    getAllCampaigns().then(setCampaigns);
  }, []);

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

          <div style={{ maxWidth: '720px' }}>
            <span className="section-tag">Decentralized Initiatives</span>
            <h1 style={{ fontSize: 'clamp(2rem, 3.2vw, 2.75rem)', marginBottom: '0.75rem' }}>
              Explore Transparent Campaigns
            </h1>
            <p style={{ color: 'var(--navy-600)', fontSize: '1.05rem' }}>
              Support audited community projects. Every campaign features milestone escrow and cryptographic proof of impact.
            </p>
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
    </div>
  );
};

export default Campaigns;
