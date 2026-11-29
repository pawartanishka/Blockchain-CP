import React from 'react';

const ProgressBar = ({ 
  value = 0, 
  max = 100, 
  showLabel = true, 
  height = '8px', 
  color = 'var(--primary-600)',
  animated = true 
}) => {
  const percentage = Math.min(100, Math.max(0, Math.round((Number(value) / Number(max)) * 100))) || 0;

  return (
    <div style={{ width: '100%' }}>
      {showLabel && (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          fontSize: '0.85rem', 
          fontWeight: 600, 
          color: 'var(--navy-700)', 
          marginBottom: '0.35rem' 
        }}>
          <span>Funded</span>
          <span style={{ color: 'var(--primary-700)' }}>{percentage}%</span>
        </div>
      )}
      <div 
        style={{
          width: '100%',
          backgroundColor: 'var(--navy-100)',
          borderRadius: '9999px',
          height: height,
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        <div 
          style={{
            width: `${percentage}%`,
            height: '100%',
            backgroundColor: color,
            borderRadius: '9999px',
            transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
            backgroundImage: animated 
              ? 'linear-gradient(45deg, rgba(255, 255, 255, 0.15) 25%, transparent 25%, transparent 50%, rgba(255, 255, 255, 0.15) 50%, rgba(255, 255, 255, 0.15) 75%, transparent 75%, transparent)' 
              : 'none',
            backgroundSize: '1rem 1rem'
          }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
