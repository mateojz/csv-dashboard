# Combo Chart Feature - Active Vehicles & Efficiency

## Overview

The **Combo Chart** replaces the previous Trips comparison bar chart with a more insightful visualization that shows both **fleet activity** (Active Vehicles) and **efficiency** (Trips per Vehicle) in a single view.

This chart appears **only when viewing the Trips metric** in the dashboard.

---

## Chart Structure

### Visualization Type
- **Combo Chart** (Bar + Line)
- **Dual Y-axis** (left and right)

### Chart Elements

```
┌─────────────────────────────────────────────────────┐
│  Active Vehicles & Trips per Vehicle                │
├─────────────────────────────────────────────────────┤
│                                                      │
│  Active                        Trips/               │
│  Vehicles                      Vehicle              │
│    ↑                              ↑                 │
│  60│          ███                                 10│
│    │      ███ ███                 ●───●            │
│  40│  ███ ███ ███         ●───●  /                 │
│    │  ███ ███ ███   ●───●        /                6│
│  20│  ███ ███ ███ /                                │
│    └──────────────────────────────────────────→    │
│      W01  W02  W03  W04  (Weeks)                   │
│                                                      │
│    ■ Active Vehicles    ● Trips / Vehicle          │
└─────────────────────────────────────────────────────┘
```

---

## Metrics Explained

### 1. Active Vehicles (Bar Series)

**Definition**: Number of unique active vehicles (drivers) per week

**Calculation**:
```
Active Vehicles per Week = COUNT(DISTINCT driver_id)
```

**Data Source**: Column H (`driver_id`)

**Aggregation Method**:
- Filters data by selected filters (country, fleet, type)
- Groups by week
- Counts distinct driver IDs
- Excludes null or "null" values

**Y-axis**: Left (Primary)
- Color: Blue (#3b82f6)
- Displayed as vertical bars
- Integer scale (step size: 1)

**Interpretation**:
- Shows fleet size/capacity week over week
- Indicates operational scale
- Higher bars = more vehicles active

---

### 2. Trips per Vehicle (Line Series)

**Definition**: Average number of trips per active vehicle per week

**Calculation**:
```
Trips per Vehicle = SUM(trips) / Active Vehicles

Where:
  - SUM(trips) = Total trips from column M
  - Active Vehicles = COUNT(DISTINCT driver_id from column H)
```

**Data Sources**:
- Column M (`trips`) - numerator
- Column H (`driver_id`) - denominator

**Safety**: If Active Vehicles = 0, returns 0 (no division by zero)

**Y-axis**: Right (Secondary)
- Color: Green (#10b981)
- Displayed as smooth line with points
- Decimal scale (up to 2 decimal places)

**Interpretation**:
- Shows fleet efficiency
- Higher values = more trips per vehicle
- Indicates driver/vehicle utilization
- Trend shows if efficiency is improving or declining

---

## When Is This Chart Shown?

### Visibility Rules

| Selected Metric | Second Chart Displayed |
|-----------------|------------------------|
| **Trips** | **Combo Chart** (Active Vehicles & Trips/Vehicle) |
| Supply Hours | Bar Chart (Weekly comparison) |
| Income | Bar Chart (Weekly comparison) |
| Income - Incentives | Bar Chart (Weekly comparison) |
| GMV | Bar Chart (Weekly comparison) |
| GMV USD | Bar Chart (Weekly comparison) |

**Key Point**: The combo chart **only** appears when viewing the Trips metric.

---

## Filter Integration

The combo chart fully respects all global filters:

### Applied Filters
1. **Country** (`country_code`)
2. **Fleet Partner** (`fleet_name`)
3. **Type** (vehicle type)

### Filter Behavior
- Data is filtered **before** aggregation
- Active Vehicles count includes only filtered records
- Trips sum includes only filtered records
- Updates automatically when filters change

### Example
If you select:
- Country: AR
- Fleet Partner: Autonomy
- Type: Gasolina

The combo chart will show:
- Only vehicles from Argentina
- Only from Autonomy fleet
- Only Gasolina vehicles
- Active vehicle counts and trips/vehicle for this filtered subset

---

## Data Validation

### Required Columns

| Column | Header Name | Used For |
|--------|-------------|----------|
| H | `driver_id` | Active Vehicles count |
| M | `trips` | Trips total |
| - | `year_calendar_week` | Week grouping |
| - | `country_code` | Country filter |
| - | `fleet_name` | Fleet filter |
| - | `Type` | Type filter |

### Validation Rules

1. **Missing driver_id column**:
   - Error displayed in UI
   - Chart will not render
   - Message: "Columnas faltantes: driver_id"

2. **driver_id = null or "null"**:
   - Excluded from active vehicle count
   - Does not throw error
   - Handled gracefully

3. **trips = null or invalid**:
   - Treated as 0
   - Does not break calculation
   - Numeric cleaning applied

4. **Active Vehicles = 0**:
   - Trips per Vehicle = 0
   - No division by zero error
   - Safe handling

---

## Reading the Chart

### Scenario 1: Growing Fleet

```
Active Vehicles: [20, 35, 45, 50]
Trips/Vehicle:   [8,  7,  6,  6]
```

**Analysis**:
- Fleet is expanding (bars getting taller)
- Efficiency is declining (line going down)
- More vehicles but less productive per vehicle
- **Possible causes**: New drivers ramping up, onboarding phase

---

### Scenario 2: Improving Efficiency

```
Active Vehicles: [40, 40, 40, 40]
Trips/Vehicle:   [5,  6,  7,  8]
```

**Analysis**:
- Stable fleet size (bars same height)
- Efficiency improving (line going up)
- Same number of vehicles doing more trips
- **Possible causes**: Better route optimization, higher demand

---

### Scenario 3: Optimal Operation

```
Active Vehicles: [50, 55, 60, 65]
Trips/Vehicle:   [8,  8,  8,  8]
```

**Analysis**:
- Growing fleet (bars increasing)
- Stable efficiency (line flat)
- Scaling while maintaining productivity
- **Ideal scenario**: Sustainable growth

---

## Technical Implementation

### Data Flow

```
CSV Raw Data
    ↓
[Apply Global Filters]
  (country, fleet, type)
    ↓
[Group by Week]
    ↓
For each week:
  1. Collect distinct driver_ids → Set
  2. Sum trips
    ↓
[Calculate Metrics]
  - activeVehicles = driverIds.size
  - tripsPerVehicle = totalTrips / activeVehicles
    ↓
[Format for Chart.js]
    ↓
Render Combo Chart
```

### Code Structure

**Data Aggregation**: `src/utils/dataProcessor.js`
```javascript
export const buildComboChartData = (data, filters) => {
  // 1. Filter data
  const filteredData = filterData(data, filters);

  // 2. Group by week
  const weeklyData = {};
  filteredData.forEach(row => {
    const week = parseWeekString(row[SCHEMA.dateColumn]);
    if (!weeklyData[week]) {
      weeklyData[week] = {
        driverIds: new Set(),
        totalTrips: 0
      };
    }

    // Add distinct driver ID
    if (row[SCHEMA.driverIdColumn]) {
      weeklyData[week].driverIds.add(String(row[SCHEMA.driverIdColumn]));
    }

    // Sum trips
    weeklyData[week].totalTrips += cleanNumericValue(row[SCHEMA.metrics.trips]);
  });

  // 3. Calculate metrics
  return weeks.map(week => {
    const activeVehicles = weeklyData[week].driverIds.size;
    const tripsPerVehicle = activeVehicles > 0
      ? weeklyData[week].totalTrips / activeVehicles
      : 0;

    return { week, activeVehicles, tripsPerVehicle };
  });
};
```

**Chart Component**: `src/components/ComboChart.jsx`
- Uses Chart.js with dual Y-axis configuration
- Left axis: Active Vehicles (bar)
- Right axis: Trips/Vehicle (line)
- Tooltips show both metrics
- Responsive and interactive

---

## UI/UX Details

### Chart Title
"Active Vehicles & Trips per Vehicle"

### Legend
- ■ **Active Vehicles** (Blue bar)
- ● **Trips / Vehicle** (Green line)

### Axis Labels
- **Left Y-axis**: "Active Vehicles" (Blue)
- **Right Y-axis**: "Trips / Vehicle" (Green)
- **X-axis**: Week labels (YYYY/WW format)

### Tooltips
On hover, shows:
```
2025 Week 02
Active Vehicles: 45
Trips / Vehicle: 7.35
```

### Responsive Design
- Adapts to screen size
- Same height as other charts (400px)
- Scrollable on mobile if needed

---

## Comparison with Previous Chart

### Before (Bar Chart)
- **Metric**: Total trips per week
- **Insight**: Volume of trips
- **Limitation**: No context on fleet size or efficiency

### After (Combo Chart)
- **Metrics**: Active Vehicles + Trips per Vehicle
- **Insights**:
  - Fleet capacity (bars)
  - Operational efficiency (line)
  - Relationship between scale and productivity
- **Advantage**: More actionable insights

---

## Use Cases

### 1. Fleet Planning
**Question**: Should we add more vehicles next week?

**Analysis**:
- Check current Active Vehicles trend
- Look at Trips/Vehicle efficiency
- If efficiency is high and stable → Add vehicles
- If efficiency is declining → Focus on optimization first

---

### 2. Performance Monitoring
**Question**: Is our fleet performing better this month?

**Analysis**:
- Compare Trips/Vehicle across weeks
- Upward trend = improving efficiency
- Downward trend = investigate causes (training, routing, demand)

---

### 3. Capacity Planning
**Question**: What's our optimal fleet size?

**Analysis**:
- Find week with highest Trips/Vehicle
- Note the Active Vehicles count at that point
- Use as benchmark for scaling decisions

---

### 4. Regional Comparison
**Question**: Which country has the most efficient fleet?

**Steps**:
1. Set Country filter to "AR" → Note Trips/Vehicle
2. Set Country filter to "BR" → Note Trips/Vehicle
3. Compare efficiency metrics
4. Investigate best practices from high-performing region

---

## Troubleshooting

### Issue: Chart shows 0 for all weeks

**Cause**: Missing or invalid `driver_id` column

**Solution**:
1. Verify CSV has `driver_id` column
2. Check that values are not all null
3. Reload CSV file

---

### Issue: Trips/Vehicle seems wrong

**Cause**: Possible data quality issue

**Solution**:
1. Verify trips column has valid numbers
2. Check if driver_id has duplicates within same week
3. Apply more specific filters to narrow down issue

---

### Issue: Chart not showing up

**Cause**: Not viewing Trips metric

**Solution**:
1. Change "Métrica" dropdown to "Trips"
2. Chart should appear as second visualization

---

### Issue: Bars very short (close to 0)

**Cause**: Very few active vehicles in filtered data

**Solution**:
1. Check your filters (country, fleet, type)
2. Try setting some filters to "Todos" (All)
3. May indicate data quality issue or filter too restrictive

---

## Future Enhancements

Potential improvements:

1. **Benchmarking**: Add horizontal line for target Trips/Vehicle
2. **Annotations**: Mark significant events or changes
3. **Forecasting**: Predict next week's metrics
4. **Alerts**: Notify when efficiency drops below threshold
5. **Drill-down**: Click bar to see plate-level details
6. **Export**: Download chart as image or PDF
7. **Comparison mode**: Show multiple fleets side-by-side

---

## Summary

The Combo Chart provides a comprehensive view of fleet operations by combining:
- **Volume**: How many vehicles are active
- **Efficiency**: How productively they're being used

This dual-metric approach enables better decision-making for:
- Fleet sizing
- Performance optimization
- Resource allocation
- Operational planning

**Key Takeaway**: Monitor both metrics together to balance growth with efficiency.
