import Papa from 'papaparse';
import { parseISO, startOfWeek, format, getISOWeek, getISOWeekYear } from 'date-fns';

/**
 * Schema definition for Fleet Partner CSV
 */
export const SCHEMA = {
  dateColumn: 'year_calendar_week', // Format: YYYY/WW
  plateColumn: 'plates_bf', // Column D
  driverIdColumn: 'driver_id', // Column H - for active vehicles count
  filters: {
    country: 'country_code',
    fleet: 'fleet_name',
    type: 'Type',
  },
  metrics: {
    trips: 'trips', // Column M
    supplyHours: 'supply_hours', // Column L
    income: 'income', // Column I
    gmv: 'gmv', // Column K
    gmvUsd: 'GMV USD', // Column T
  },
  calculatedMetrics: {
    incomeMinusIncentives: {
      columns: ['income', 'incentive_income'], // I - J
    },
  },
};

/**
 * Parse CSV file and return structured data
 */
export const parseCSV = (file) => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false, // Keep as strings to handle $ and commas
      complete: (results) => {
        resolve(results.data);
      },
      error: (error) => {
        reject(error);
      },
    });
  });
};

/**
 * Clean numeric value (remove $, commas, quotes)
 */
const cleanNumericValue = (value) => {
  if (value === null || value === undefined || value === '') return 0;
  if (typeof value === 'number') return value;

  // Remove $, commas, quotes, and spaces
  const cleaned = String(value).replace(/[\$,"\s]/g, '');
  const parsed = parseFloat(cleaned);

  return isNaN(parsed) ? 0 : parsed;
};

/**
 * Validate CSV schema against expected columns
 */
export const validateSchema = (data) => {
  if (!data || data.length === 0) {
    return { valid: false, error: 'El archivo CSV está vacío' };
  }

  const headers = Object.keys(data[0]);
  const requiredColumns = [
    SCHEMA.dateColumn,
    SCHEMA.filters.country,
    SCHEMA.filters.fleet,
    SCHEMA.filters.type,
    SCHEMA.metrics.trips,
    SCHEMA.metrics.supplyHours,
    SCHEMA.metrics.income,
    SCHEMA.metrics.gmv,
    SCHEMA.metrics.gmvUsd,
    'incentive_income', // Needed for calculated metric
  ];

  const missingColumns = requiredColumns.filter((col) => !headers.includes(col));

  if (missingColumns.length > 0) {
    return {
      valid: false,
      error: `Columnas faltantes: ${missingColumns.join(', ')}`,
      missingColumns,
    };
  }

  return { valid: true };
};

/**
 * Parse date from YYYY/WW format to week key
 * @param {string} weekString - Format: "2025/02"
 * @returns {string} - Format: "2025-W02" for sorting and grouping
 */
const parseWeekString = (weekString) => {
  if (!weekString) return null;

  const match = String(weekString).match(/^(\d{4})\/(\d{1,2})$/);
  if (!match) return null;

  const year = match[1];
  const week = match[2].padStart(2, '0');

  return `${year}-W${week}`;
};

/**
 * Format week key for display
 * @param {string} weekKey - Format: "2025-W02"
 * @returns {string} - Format: "2025 Week 02"
 */
const formatWeekLabel = (weekKey) => {
  if (!weekKey) return '';

  const match = weekKey.match(/^(\d{4})-W(\d{2})$/);
  if (!match) return weekKey;

  return `${match[1]} Week ${match[2]}`;
};

/**
 * Get unique values for a filter column
 */
export const getUniqueValues = (data, columnName) => {
  const values = new Set();

  data.forEach((row) => {
    const value = row[columnName];
    if (value !== null && value !== undefined && value !== '') {
      values.add(String(value));
    }
  });

  return ['all', ...Array.from(values).sort()];
};

/**
 * Calculate metric value for a row
 */
const calculateMetricValue = (row, metricName) => {
  switch (metricName) {
    case 'trips':
      return cleanNumericValue(row[SCHEMA.metrics.trips]);

    case 'supplyHours':
      return cleanNumericValue(row[SCHEMA.metrics.supplyHours]);

    case 'income':
      return cleanNumericValue(row[SCHEMA.metrics.income]);

    case 'gmv':
      return cleanNumericValue(row[SCHEMA.metrics.gmv]);

    case 'gmvUsd':
      return cleanNumericValue(row[SCHEMA.metrics.gmvUsd]);

    case 'incomeMinusIncentives':
      const income = cleanNumericValue(row[SCHEMA.metrics.income]);
      const incentives = cleanNumericValue(row['incentive_income']);
      return income - incentives;

    default:
      return 0;
  }
};

/**
 * Filter data based on selected filters
 */
export const filterData = (data, filters) => {
  return data.filter((row) => {
    const countryMatch =
      !filters.country ||
      filters.country === 'all' ||
      row[SCHEMA.filters.country] === filters.country;

    const fleetMatch =
      !filters.fleet || filters.fleet === 'all' || row[SCHEMA.filters.fleet] === filters.fleet;

    const typeMatch =
      !filters.type || filters.type === 'all' || row[SCHEMA.filters.type] === filters.type;

    return countryMatch && fleetMatch && typeMatch;
  });
};

/**
 * Group data by week and calculate metrics
 */
export const groupByWeek = (data, metricName, filters = {}) => {
  // First filter the data
  const filteredData = filterData(data, filters);

  const weeklyData = {};

  filteredData.forEach((row) => {
    const weekString = row[SCHEMA.dateColumn];
    const weekKey = parseWeekString(weekString);

    if (!weekKey) return;

    const metricValue = calculateMetricValue(row, metricName);

    if (!weeklyData[weekKey]) {
      weeklyData[weekKey] = {
        total: 0,
        count: 0,
        values: [],
      };
    }

    weeklyData[weekKey].total += metricValue;
    weeklyData[weekKey].count += 1;
    weeklyData[weekKey].values.push(metricValue);
  });

  return weeklyData;
};

/**
 * Calculate weekly metrics with WoW comparison
 */
export const calculateWeeklyMetrics = (weeklyData) => {
  const weeks = Object.keys(weeklyData).sort();
  const metrics = [];

  weeks.forEach((weekKey, index) => {
    const data = weeklyData[weekKey];
    const average = data.count > 0 ? data.total / data.count : 0;

    let weekOverWeekChange = null;
    let weekOverWeekPercentage = null;

    // Calculate WoW if previous week exists
    if (index > 0) {
      const prevWeekKey = weeks[index - 1];
      const prevWeekData = weeklyData[prevWeekKey];

      if (prevWeekData && prevWeekData.count > 0) {
        const prevTotal = prevWeekData.total;
        weekOverWeekChange = data.total - prevTotal;
        weekOverWeekPercentage =
          prevTotal !== 0 ? ((weekOverWeekChange / prevTotal) * 100).toFixed(2) : null;
      }
    }

    metrics.push({
      week: weekKey,
      weekLabel: formatWeekLabel(weekKey),
      total: data.total,
      average: average,
      count: data.count,
      weekOverWeekChange,
      weekOverWeekPercentage,
    });
  });

  return metrics;
};

/**
 * Get summary statistics for filtered data
 */
export const getSummaryStats = (metrics) => {
  if (!metrics || metrics.length === 0) {
    return {
      latestWeekTotal: 0,
      latestWeekAverage: 0,
      latestWeekChange: null,
      overallTotal: 0,
      overallAverage: 0,
    };
  }

  const latestWeek = metrics[metrics.length - 1];
  const overallTotal = metrics.reduce((sum, m) => sum + m.total, 0);
  const overallAverage = overallTotal / metrics.length;

  return {
    latestWeekTotal: latestWeek.total,
    latestWeekAverage: latestWeek.average,
    latestWeekChange: latestWeek.weekOverWeekPercentage,
    overallTotal: overallTotal,
    overallAverage: overallAverage,
  };
};

/**
 * Get available metrics
 */
export const getAvailableMetrics = () => {
  return [
    { id: 'trips', label: 'Trips', description: 'Total número de viajes' },
    { id: 'supplyHours', label: 'Supply Hours', description: 'Horas online totales' },
    { id: 'income', label: 'Income', description: 'Ingresos totales' },
    {
      id: 'incomeMinusIncentives',
      label: 'Income - Incentives',
      description: 'Ingresos menos incentivos',
    },
    { id: 'gmv', label: 'GMV', description: 'Gross Merchandise Value' },
    { id: 'gmvUsd', label: 'GMV USD', description: 'GMV en dólares' },
  ];
};

/**
 * Build pivot table data: Plate × Week with Trips and Income
 */
export const buildPivotTable = (data, filters = {}) => {
  // Filter data first
  const filteredData = filterData(data, filters);

  // Get unique plates and weeks
  const plates = new Set();
  const weeks = new Set();

  filteredData.forEach((row) => {
    const plate = row[SCHEMA.plateColumn];
    const weekString = row[SCHEMA.dateColumn];
    const weekKey = parseWeekString(weekString);

    if (plate && weekKey) {
      plates.add(String(plate));
      weeks.add(weekKey);
    }
  });

  // Sort plates and weeks
  const sortedPlates = Array.from(plates).sort();
  const sortedWeeks = Array.from(weeks).sort();

  // Build aggregation map: plate_week -> {trips, income}
  const aggregationMap = {};

  filteredData.forEach((row) => {
    const plate = String(row[SCHEMA.plateColumn] || '');
    const weekString = row[SCHEMA.dateColumn];
    const weekKey = parseWeekString(weekString);

    if (!plate || !weekKey) return;

    const mapKey = `${plate}_${weekKey}`;

    if (!aggregationMap[mapKey]) {
      aggregationMap[mapKey] = {
        trips: 0,
        income: 0,
      };
    }

    aggregationMap[mapKey].trips += cleanNumericValue(row[SCHEMA.metrics.trips]);
    aggregationMap[mapKey].income += cleanNumericValue(row[SCHEMA.metrics.income]);
  });

  // Build final matrix with explicit zeros for missing combinations
  const pivotData = sortedPlates.map((plate) => {
    const row = { plate };

    sortedWeeks.forEach((week) => {
      const mapKey = `${plate}_${week}`;
      const data = aggregationMap[mapKey] || { trips: 0, income: 0 };

      row[week] = data;
    });

    return row;
  });

  return {
    plates: sortedPlates,
    weeks: sortedWeeks,
    data: pivotData,
  };
};

/**
 * Build combo chart data for Active Vehicles and Trips per Vehicle
 * Used specifically for Trips metric visualization
 */
export const buildComboChartData = (data, filters = {}) => {
  // Filter data first
  const filteredData = filterData(data, filters);

  // Group by week
  const weeklyData = {};

  filteredData.forEach((row) => {
    const weekString = row[SCHEMA.dateColumn];
    const weekKey = parseWeekString(weekString);

    if (!weekKey) return;

    if (!weeklyData[weekKey]) {
      weeklyData[weekKey] = {
        driverIds: new Set(),
        totalTrips: 0,
      };
    }

    // Add driver ID (for distinct count)
    const driverId = row[SCHEMA.driverIdColumn];
    if (driverId && driverId !== 'null' && driverId !== null) {
      weeklyData[weekKey].driverIds.add(String(driverId));
    }

    // Sum trips
    const trips = cleanNumericValue(row[SCHEMA.metrics.trips]);
    weeklyData[weekKey].totalTrips += trips;
  });

  // Sort weeks and build final arrays
  const weeks = Object.keys(weeklyData).sort();

  const comboData = weeks.map((weekKey) => {
    const data = weeklyData[weekKey];
    const activeVehicles = data.driverIds.size;
    const tripsPerVehicle = activeVehicles > 0 ? data.totalTrips / activeVehicles : 0;

    return {
      week: weekKey,
      weekLabel: formatWeekLabel(weekKey),
      activeVehicles: activeVehicles,
      tripsPerVehicle: tripsPerVehicle,
      totalTrips: data.totalTrips,
    };
  });

  return comboData;
};
