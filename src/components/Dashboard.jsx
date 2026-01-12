import React, { useState, useEffect } from 'react';
import MetricCard from './MetricCard';
import { LineChart, BarChart } from './Charts';
import ComboChart from './ComboChart';
import PivotTable from './PivotTable';
import {
  parseCSV,
  validateSchema,
  groupByWeek,
  calculateWeeklyMetrics,
  getUniqueValues,
  getSummaryStats,
  getAvailableMetrics,
  buildPivotTable,
  buildComboChartData,
  SCHEMA,
} from '../utils/dataProcessor';
import './Dashboard.css';

const Dashboard = () => {
  const [rawData, setRawData] = useState(null);
  const [selectedMetric, setSelectedMetric] = useState('trips');
  const [filters, setFilters] = useState({
    country: 'all',
    fleet: 'all',
    type: 'all',
  });
  const [filterOptions, setFilterOptions] = useState({
    countries: ['all'],
    fleets: ['all'],
    types: ['all'],
  });
  const [metrics, setMetrics] = useState([]);
  const [pivotData, setPivotData] = useState(null);
  const [comboChartData, setComboChartData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const availableMetrics = getAvailableMetrics();

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const data = await parseCSV(file);

      // Validate schema
      const validation = validateSchema(data);
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      setRawData(data);

      // Get unique values for filters
      const countries = getUniqueValues(data, SCHEMA.filters.country);
      const fleets = getUniqueValues(data, SCHEMA.filters.fleet);
      const types = getUniqueValues(data, SCHEMA.filters.type);

      setFilterOptions({
        countries,
        fleets,
        types,
      });

      // Reset filters
      setFilters({
        country: 'all',
        fleet: 'all',
        type: 'all',
      });

      // Process initial data
      processData(data, 'trips', { country: 'all', fleet: 'all', type: 'all' });
    } catch (err) {
      setError(err.message);
      console.error('Error processing CSV:', err);
    } finally {
      setLoading(false);
    }
  };

  const processData = (data, metric, currentFilters) => {
    const weeklyData = groupByWeek(data, metric, currentFilters);
    const weeklyMetrics = calculateWeeklyMetrics(weeklyData);
    setMetrics(weeklyMetrics);
  };

  useEffect(() => {
    if (rawData) {
      processData(rawData, selectedMetric, filters);
      // Build pivot table data
      const pivot = buildPivotTable(rawData, filters);
      setPivotData(pivot);

      // Build combo chart data for trips metric
      if (selectedMetric === 'trips') {
        const combo = buildComboChartData(rawData, filters);
        setComboChartData(combo);
      }
    }
  }, [selectedMetric, filters, rawData]);

  const handleMetricChange = (event) => {
    setSelectedMetric(event.target.value);
  };

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: value,
    }));
  };

  const summaryStats = getSummaryStats(metrics);

  // Prepare chart data
  const prepareChartData = () => {
    return {
      labels: metrics.map((m) => m.weekLabel),
      datasets: [
        {
          label: availableMetrics.find((m) => m.id === selectedMetric)?.label || selectedMetric,
          data: metrics.map((m) => m.total),
        },
      ],
    };
  };

  const chartData = metrics.length > 0 ? prepareChartData() : null;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Fleet Partner Dashboard</h1>
        <p className="dashboard-subtitle">
          Análisis semanal de métricas operacionales con comparación week-over-week
        </p>
      </div>

      <div className="upload-section">
        <label htmlFor="csv-upload" className="upload-button">
          {rawData ? 'Cambiar archivo CSV' : 'Cargar archivo CSV'}
        </label>
        <input
          id="csv-upload"
          type="file"
          accept=".csv"
          onChange={handleFileUpload}
          className="upload-input"
        />
      </div>

      {loading && (
        <div className="message-box loading">
          <div className="spinner"></div>
          <span>Procesando archivo...</span>
        </div>
      )}

      {error && (
        <div className="message-box error">
          <strong>Error:</strong> {error}
        </div>
      )}

      {rawData && (
        <>
          <div className="filters-section">
            <div className="filter-group">
              <label htmlFor="metric-select">Métrica:</label>
              <select
                id="metric-select"
                value={selectedMetric}
                onChange={handleMetricChange}
                className="filter-select"
              >
                {availableMetrics.map((metric) => (
                  <option key={metric.id} value={metric.id} title={metric.description}>
                    {metric.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="country-select">Country:</label>
              <select
                id="country-select"
                value={filters.country}
                onChange={(e) => handleFilterChange('country', e.target.value)}
                className="filter-select"
              >
                {filterOptions.countries.map((country) => (
                  <option key={country} value={country}>
                    {country === 'all' ? 'Todos' : country}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="fleet-select">Fleet Partner:</label>
              <select
                id="fleet-select"
                value={filters.fleet}
                onChange={(e) => handleFilterChange('fleet', e.target.value)}
                className="filter-select"
              >
                {filterOptions.fleets.map((fleet) => (
                  <option key={fleet} value={fleet}>
                    {fleet === 'all' ? 'Todos' : fleet}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="type-select">Type:</label>
              <select
                id="type-select"
                value={filters.type}
                onChange={(e) => handleFilterChange('type', e.target.value)}
                className="filter-select"
              >
                {filterOptions.types.map((type) => (
                  <option key={type} value={type}>
                    {type === 'all' ? 'Todos' : type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {metrics.length > 0 && (
            <>
              <div className="metrics-grid">
                <MetricCard
                  title="Total Última Semana"
                  value={summaryStats.latestWeekTotal}
                  change={0}
                  changePercentage={summaryStats.latestWeekChange}
                />
                <MetricCard
                  title="Promedio Última Semana"
                  value={summaryStats.latestWeekAverage}
                  change={0}
                  changePercentage={summaryStats.latestWeekChange}
                />
                <MetricCard
                  title="Total Acumulado"
                  value={summaryStats.overallTotal}
                  change={null}
                  changePercentage={null}
                />
                <MetricCard
                  title="Promedio General"
                  value={summaryStats.overallAverage}
                  change={null}
                  changePercentage={null}
                />
              </div>

              {chartData && (
                <div className="charts-section">
                  <div className="chart-wrapper">
                    <LineChart
                      data={chartData}
                      title={`${availableMetrics.find((m) => m.id === selectedMetric)?.label} - Tendencia Semanal`}
                    />
                  </div>
                  <div className="chart-wrapper">
                    {selectedMetric === 'trips' ? (
                      <ComboChart
                        data={comboChartData}
                        title="Active Vehicles & Trips per Vehicle"
                      />
                    ) : (
                      <BarChart
                        data={chartData}
                        title={`${availableMetrics.find((m) => m.id === selectedMetric)?.label} - Comparación Semanal`}
                      />
                    )}
                  </div>
                </div>
              )}

              {/* Pivot Table */}
              {pivotData && pivotData.data.length > 0 && (
                <PivotTable pivotData={pivotData} />
              )}
            </>
          )}

          {metrics.length === 0 && !loading && (
            <div className="message-box info">
              No hay datos que coincidan con los filtros seleccionados. Prueba con otros filtros.
            </div>
          )}
        </>
      )}

      {!rawData && !loading && !error && (
        <div className="empty-state">
          <div className="empty-state-icon">📊</div>
          <h2>Comienza cargando un archivo CSV</h2>
          <p>
            Tu archivo debe seguir el schema de Fleet Partner:
            <ul>
              <li>Columna de fecha: <code>year_calendar_week</code> (formato: YYYY/WW)</li>
              <li>Filtros: <code>country_code</code>, <code>fleet_name</code>, <code>Type</code></li>
              <li>Métricas: <code>trips</code>, <code>supply_hours</code>, <code>income</code>, <code>gmv</code>, etc.</li>
            </ul>
          </p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
