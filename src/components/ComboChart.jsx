import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Chart } from 'react-chartjs-2';
import './Charts.css';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export const ComboChart = ({ data, title }) => {
  if (!data || data.length === 0) {
    return (
      <div className="chart-container">
        <p>No hay datos disponibles para el gráfico combinado.</p>
      </div>
    );
  }

  const chartData = {
    labels: data.map((d) => d.weekLabel),
    datasets: [
      {
        type: 'bar',
        label: 'Active Vehicles',
        data: data.map((d) => d.activeVehicles),
        backgroundColor: '#3b82f6',
        borderColor: '#2563eb',
        borderWidth: 1,
        yAxisID: 'y-left',
        order: 2,
      },
      {
        type: 'line',
        label: 'Trips / Vehicle',
        data: data.map((d) => d.tripsPerVehicle),
        borderColor: '#10b981',
        backgroundColor: '#10b98120',
        borderWidth: 3,
        pointRadius: 5,
        pointHoverRadius: 7,
        pointBackgroundColor: '#10b981',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        yAxisID: 'y-right',
        order: 1,
        tension: 0.4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          padding: 15,
          font: {
            size: 12,
            weight: '500',
          },
          usePointStyle: true,
        },
      },
      title: {
        display: true,
        text: title,
        font: {
          size: 16,
          weight: '600',
        },
        padding: {
          bottom: 20,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleFont: {
          size: 13,
          weight: '600',
        },
        bodyFont: {
          size: 12,
        },
        cornerRadius: 8,
        callbacks: {
          label: function (context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              if (context.dataset.label === 'Trips / Vehicle') {
                label += context.parsed.y.toFixed(2);
              } else {
                label += context.parsed.y;
              }
            }
            return label;
          },
        },
      },
    },
    scales: {
      'y-left': {
        type: 'linear',
        position: 'left',
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          font: {
            size: 11,
          },
          stepSize: 1,
        },
        title: {
          display: true,
          text: 'Active Vehicles',
          font: {
            size: 12,
            weight: '600',
          },
          color: '#3b82f6',
        },
      },
      'y-right': {
        type: 'linear',
        position: 'right',
        beginAtZero: true,
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 11,
          },
        },
        title: {
          display: true,
          text: 'Trips / Vehicle',
          font: {
            size: 12,
            weight: '600',
          },
          color: '#10b981',
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 11,
          },
        },
      },
    },
  };

  return (
    <div className="chart-container">
      <Chart type="bar" data={chartData} options={options} />
    </div>
  );
};

export default ComboChart;
