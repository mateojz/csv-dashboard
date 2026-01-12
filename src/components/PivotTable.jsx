import React from 'react';
import './PivotTable.css';

const PivotTable = ({ pivotData }) => {
  if (!pivotData || !pivotData.data || pivotData.data.length === 0) {
    return (
      <div className="pivot-table-empty">
        <p>No hay datos disponibles para la tabla pivot.</p>
      </div>
    );
  }

  const { weeks, data } = pivotData;

  const formatNumber = (value) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatWeekLabel = (weekKey) => {
    const match = weekKey.match(/^(\d{4})-W(\d{2})$/);
    if (!match) return weekKey;
    return `${match[1]}/W${match[2]}`;
  };

  return (
    <div className="pivot-table-container">
      <div className="pivot-table-header">
        <h3>Pivot Table: Plates × Weeks</h3>
        <p className="pivot-table-subtitle">
          Trips e Income agrupados por placa y semana
        </p>
      </div>

      <div className="pivot-table-wrapper">
        <table className="pivot-table">
          <thead>
            {/* First header row: Week groups */}
            <tr className="pivot-table-header-row-1">
              <th className="pivot-table-plate-header" rowSpan="2">
                Plate
              </th>
              {weeks.map((week) => (
                <th key={week} colSpan="2" className="pivot-table-week-header">
                  {formatWeekLabel(week)}
                </th>
              ))}
            </tr>

            {/* Second header row: Trips and Income sub-columns */}
            <tr className="pivot-table-header-row-2">
              {weeks.map((week) => (
                <React.Fragment key={week}>
                  <th className="pivot-table-metric-header">Trips</th>
                  <th className="pivot-table-metric-header">Income</th>
                </React.Fragment>
              ))}
            </tr>
          </thead>

          <tbody>
            {data.map((row, index) => (
              <tr key={row.plate} className={index % 2 === 0 ? 'row-even' : 'row-odd'}>
                <td className="pivot-table-plate-cell">{row.plate}</td>
                {weeks.map((week) => {
                  const cellData = row[week] || { trips: 0, income: 0 };
                  return (
                    <React.Fragment key={week}>
                      <td className="pivot-table-data-cell trips">
                        {formatNumber(cellData.trips)}
                      </td>
                      <td className="pivot-table-data-cell income">
                        {formatCurrency(cellData.income)}
                      </td>
                    </React.Fragment>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pivot-table-footer">
        <span className="pivot-table-count">
          {data.length} plates × {weeks.length} weeks
        </span>
      </div>
    </div>
  );
};

export default PivotTable;
