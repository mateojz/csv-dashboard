import React from 'react';
import './MetricCard.css';

const MetricCard = ({ title, value, change, changePercentage, format = 'number' }) => {
  const formatValue = (val) => {
    if (format === 'currency') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(val);
    }
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(val);
  };

  const isPositive = change > 0;
  const isNegative = change < 0;

  return (
    <div className="metric-card">
      <div className="metric-card-header">
        <h3 className="metric-card-title">{title}</h3>
      </div>
      <div className="metric-card-body">
        <div className="metric-value">{formatValue(value)}</div>
        {changePercentage !== null && changePercentage !== undefined && (
          <div className={`metric-change ${isPositive ? 'positive' : isNegative ? 'negative' : 'neutral'}`}>
            <span className="change-icon">{isPositive ? '↑' : isNegative ? '↓' : '→'}</span>
            <span className="change-value">
              {Math.abs(changePercentage)}% vs última semana
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default MetricCard;
