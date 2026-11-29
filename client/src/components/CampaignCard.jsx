import React from 'react';
import { Link } from 'react-router-dom';
import ProgressBar from './ProgressBar';
import { CheckCircle2, HeartHandshake, Eye, Sparkles } from 'lucide-react';

const CampaignCard = ({ campaign, onDonateClick }) => {
  const {
    id,
    title,
    category,
    ngoName,
    ngoVerified,
    image,
    description,
    targetAmountEth,
    collectedAmountEth,
    donorCount
  } = campaign;

  const percentage = Math.min(100, Math.round((collectedAmountEth / targetAmountEth) * 100));
  const remainingEth = Math.max(0, (targetAmountEth - collectedAmountEth)).toFixed(2);

  return (
    <div className="card card-hoverable" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Image Thumbnail with Category Tag */}
      <div style={{ position: 'relative', width: '100%', height: '200px', overflow: 'hidden', backgroundColor: 'var(--navy-100)' }}>
        <img 
          src={image} 
          alt={title}
          loading="lazy"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform var(--transition-slow)'
          }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.04)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1.0)'}
        />
        <div style={{ position: 'absolute', top: '12px', left: '12px' }}>
          <span className="badge badge-green" style={{ boxShadow: 'var(--shadow-sm)' }}>
            {category}
          </span>
        </div>
        <div style={{ position: 'absolute', top: '12px', right: '12px' }}>
          <span className="badge badge-slate" style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)', color: '#ffffff' }}>
            {donorCount} Donors
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: '1 0 auto' }}>
        {/* NGO Attribution */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
          <span style={{ fontWeight: 600, color: 'var(--navy-600)' }}>{ngoName}</span>
          {ngoVerified && (
            <span title="Verified NGO on Smart Contract" style={{ display: 'inline-flex', color: 'var(--primary-600)' }}>
              <CheckCircle2 size={15} />
            </span>
          )}
        </div>

        {/* Campaign Title */}
        <h3 
          style={{ 
            fontSize: '1.15rem', 
            fontWeight: 700, 
            marginBottom: '0.6rem', 
            color: 'var(--navy-900)',
            lineHeight: 1.35,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            minHeight: '2.7rem'
          }}
        >
          <Link to={`/campaigns/${id}`} style={{ color: 'inherit' }}>
            {title}
          </Link>
        </h3>

        {/* Description snippet */}
        <p 
          style={{ 
            fontSize: '0.88rem', 
            color: 'var(--navy-500)', 
            marginBottom: '1.25rem',
            lineHeight: 1.5,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {description}
        </p>

        {/* Progress Bar & Target Metrics */}
        <div style={{ marginTop: 'auto', marginBottom: '1.25rem' }}>
          <ProgressBar value={collectedAmountEth} max={targetAmountEth} />

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(3, 1fr)', 
            marginTop: '0.85rem', 
            paddingTop: '0.75rem',
            borderTop: '1px solid var(--border-light)',
            textAlign: 'left'
          }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--navy-400)', fontWeight: 500 }}>Raised</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--navy-900)' }}>
                {collectedAmountEth} <span style={{ fontSize: '0.75rem', color: 'var(--primary-700)' }}>ETH</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--navy-400)', fontWeight: 500 }}>Target</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--navy-900)' }}>
                {targetAmountEth} <span style={{ fontSize: '0.75rem', color: 'var(--navy-600)' }}>ETH</span>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--navy-400)', fontWeight: 500 }}>Remaining</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--navy-700)' }}>
                {remainingEth} <span style={{ fontSize: '0.75rem' }}>ETH</span>
              </div>
            </div>
          </div>
        </div>

        {/* Card Action Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
          <Link 
            to={`/campaigns/${id}`}
            className="btn btn-outline btn-sm"
            style={{ width: '100%' }}
          >
            <Eye size={15} />
            <span>View Details</span>
          </Link>
          <button
            onClick={() => onDonateClick ? onDonateClick(campaign) : null}
            className="btn btn-primary btn-sm"
            style={{ width: '100%' }}
          >
            <HeartHandshake size={15} />
            <span>Donate</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CampaignCard;
