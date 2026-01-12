# Pivot Table Feature - User Guide

## Overview

A new **Pivot Table** visualization has been added to the Fleet Partner Dashboard. This table provides a comprehensive view of **Plates × Weeks** with grouped metrics.

---

## Table Structure

### Layout

```
┌─────────┬────────────────────┬────────────────────┬─────
│         │   2025/W01         │   2025/W02         │  ...
│  Plate  ├──────────┬─────────┼──────────┬─────────┤
│         │  Trips   │ Income  │  Trips   │ Income  │
├─────────┼──────────┼─────────┼──────────┼─────────┤
│ AG343DI │    5     │ $21,035 │    8     │ $32,150 │
│ AG774VR │   78     │$339,121 │   65     │$290,000 │
│ AG898IX │   42     │$217,698 │   50     │$245,320 │
└─────────┴──────────┴─────────┴──────────┴─────────┘
```

### Column Structure

1. **First Column (Sticky)**: Plate number
2. **Week Groups**: Each week (YYYY/WW) is a grouped header spanning 2 sub-columns
3. **Sub-columns under each week**:
   - **Trips**: Total number of trips
   - **Income**: Total income (in USD)

---

## Features

### 1. Grouped Column Headers
- Week headers span across both Trips and Income
- Color-coded for easy identification:
  - Week headers: Blue background
  - Metric sub-headers: Light blue background

### 2. Sticky First Column
- The "Plate" column remains visible when scrolling horizontally
- Makes it easy to track which plate you're viewing

### 3. Horizontal Scrolling
- When many weeks are present, the table scrolls horizontally
- Custom scrollbar for better UX

### 4. Data Completeness
- **Full matrix**: All Plate × Week combinations are shown
- **Missing data**: If a plate has no activity in a week, displays `0` for both Trips and Income
- **No gaps**: The table always shows complete data

### 5. Filter Integration
- The pivot table fully respects all global filters:
  - **Country** filter
  - **Fleet Partner** filter
  - **Type** filter
- Only plates associated with the selected Fleet Partner are shown
- Data updates automatically when filters change

---

## Aggregation Rules

### Weekly Granularity
- Data is strictly grouped by week (YYYY/WW format)
- No daily or monthly aggregations

### Trips Calculation
```
Trips per Plate per Week = SUM(trips)
```
- Sums all trip values from column M in the CSV
- Groups by Plate and Week

### Income Calculation
```
Income per Plate per Week = SUM(income)
```
- Sums all income values from column I in the CSV
- Groups by Plate and Week
- Displayed as currency (USD)

### Missing Combinations
- If a Plate has no records for a specific Week: displays `0` for both metrics
- Ensures complete data visibility

---

## How to Use

### Step 1: Load CSV Data
1. Click "Cargar archivo CSV"
2. Select your Fleet Partner CSV file
3. The dashboard validates the schema automatically

### Step 2: Apply Filters (Optional)
- Select **Country** to filter by specific country
- Select **Fleet Partner** to view specific partners
- Select **Type** to filter by vehicle type
- The pivot table updates automatically

### Step 3: View Pivot Table
- Scroll down past the charts
- The pivot table appears below the line and bar charts
- Scroll horizontally to view all weeks

### Step 4: Analyze Data
- Compare trips and income across weeks for each plate
- Identify plates with high/low activity
- Spot trends and anomalies
- Track week-over-week changes

---

## Visual Design

### Color Scheme
- **Week headers**: Blue (`#3b82f6`)
- **Metric sub-headers**: Light blue (`#dbeafe`)
- **Plate column header**: Gray (`#edf2f7`)
- **Data cells**:
  - Trips: Dark gray (`#2d3748`)
  - Income: Green (`#059669`)

### Row Styling
- **Alternating rows**: Light gray/white for better readability
- **Hover effect**: Rows highlight on hover
- **Sticky header**: Headers remain visible when scrolling vertically

### Responsive Design
- On mobile/tablet: Reduced padding and font sizes
- Horizontal scrolling enabled for all screen sizes

---

## Data Requirements

### Required CSV Columns

The pivot table requires these columns to be present:

| Column Name | Used For |
|-------------|----------|
| `plates_bf` | Row identifiers (Plates) |
| `year_calendar_week` | Column grouping (Weeks) |
| `trips` | Trips metric |
| `income` | Income metric |
| `country_code` | Country filter |
| `fleet_name` | Fleet Partner filter |
| `Type` | Type filter |

### Validation
- If required columns are missing, an error message is displayed
- The pivot table will not render until valid data is loaded

---

## Example Use Cases

### 1. Fleet Performance Analysis
**Scenario**: You want to see which plates in the "Autonomy" fleet performed best in Week 02.

**Steps**:
1. Set **Fleet Partner** filter to "Autonomy"
2. Scroll to the pivot table
3. Look at the "2025/W02" columns
4. Sort mentally or export data for further analysis

### 2. Week-over-Week Comparison
**Scenario**: Track if a specific plate's trips increased from Week 01 to Week 02.

**Steps**:
1. Find the plate row in the table
2. Compare Trips values under "2025/W01" vs "2025/W02"
3. Check if Income changed proportionally

### 3. Identify Inactive Plates
**Scenario**: Find plates that had no activity in specific weeks.

**Steps**:
1. Apply desired filters
2. Scan the pivot table for cells showing `0` trips
3. These indicate plates with no activity that week

### 4. Country-Specific Analysis
**Scenario**: Compare plate performance in Argentina vs Brazil.

**Steps**:
1. Set **Country** filter to "AR"
2. Note the plate performance
3. Change filter to "BR"
4. Compare the results

---

## Technical Details

### Data Processing Flow

```
CSV Data
  ↓
[Apply Global Filters]
  ↓
[Extract Unique Plates]
  ↓
[Extract Unique Weeks]
  ↓
[Build Aggregation Map]
  ↓
[Create Full Plate × Week Matrix]
  ↓
[Fill Missing Combinations with 0]
  ↓
Pivot Table Display
```

### Performance
- **Optimized aggregation**: Single pass through filtered data
- **Efficient rendering**: React component with minimal re-renders
- **Lazy loading**: Table only renders when data is available

### Browser Compatibility
- Works on all modern browsers (Chrome, Firefox, Safari, Edge)
- Horizontal scrolling supported on all devices
- Sticky columns use `position: sticky` (CSS standard)

---

## Troubleshooting

### Issue: "No hay datos disponibles para la tabla pivot"

**Cause**: No data matches the current filters or CSV is invalid

**Solution**:
1. Check that the CSV file is loaded
2. Try setting all filters to "Todos" (All)
3. Verify the CSV has required columns

### Issue: Pivot table is empty/blank

**Cause**: Missing `plates_bf` column or invalid week format

**Solution**:
1. Verify CSV has `plates_bf` column
2. Check that `year_calendar_week` follows YYYY/WW format
3. Reload the CSV file

### Issue: Horizontal scrolling not working

**Cause**: Browser CSS issue or insufficient data

**Solution**:
1. Try refreshing the page (Cmd+R or Ctrl+R)
2. Check if you have more than 2-3 weeks of data
3. Try zooming out in the browser

### Issue: Sticky column not staying fixed

**Cause**: Browser may not support `position: sticky`

**Solution**:
1. Update your browser to the latest version
2. Try a different browser (Chrome, Firefox, Edge)

---

## Future Enhancements

Potential improvements for future versions:

1. **Export to Excel/CSV**: Download pivot table data
2. **Column sorting**: Sort by Trips or Income
3. **Column resizing**: Adjust column widths manually
4. **Row totals**: Add summary row at bottom
5. **Week range selector**: Show only specific weeks
6. **Color coding**: Highlight high/low performers
7. **Inline editing**: Update values directly in table

---

## Feedback

If you encounter issues or have suggestions for the pivot table:
1. Check this guide first
2. Verify CSV data format
3. Try refreshing the browser
4. Check browser console for errors (F12)

---

## Summary

The pivot table provides a powerful way to analyze fleet performance at the Plate × Week level. It integrates seamlessly with the existing dashboard filters and provides complete, zero-filled data for comprehensive analysis.

**Key Takeaways**:
- ✅ Full Plate × Week matrix
- ✅ Grouped column headers (Week > Trips/Income)
- ✅ Sticky first column for easy navigation
- ✅ Respects all global filters
- ✅ Zero-filled for missing data
- ✅ Automatic updates on filter changes
