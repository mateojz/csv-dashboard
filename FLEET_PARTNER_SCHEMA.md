# Fleet Partner Dashboard - Schema Documentation

## 📋 CSV Schema Requirements

Your CSV file must contain the following columns with **exact header names**:

### Required Columns

| Column Name | Type | Description | Example |
|-------------|------|-------------|---------|
| `year_calendar_week` | String | Week identifier in YYYY/WW format | `2025/02` |
| `country_code` | String | ISO country code | `AR`, `BR`, `MX` |
| `fleet_name` | String | Fleet partner name | `Autonomy`, `Partner A` |
| `Type` | String | Vehicle type (case-sensitive) | `Gasolina`, `Electrico` |
| `trips` | Numeric | Total number of trips | `78` |
| `supply_hours` | Numeric | Hours online/available | `32.3` |
| `income` | Numeric/String | Total income (can include $ and commas) | `$330,121.39` or `330121.39` |
| `incentive_income` | Numeric | Incentive payments | `9000` |
| `gmv` | Numeric/String | Gross Merchandise Value | `403,109.65` |
| `GMV USD` | Numeric/String | GMV in US Dollars | `$392.51` |

### Optional Columns

These columns can exist in your CSV but are not processed by the dashboard:
- `plates_bf`, `plate_no_encode`, `partner_id`, `driver_id`
- `tph`, `ipt`, `dar`, `dcr`
- `total income`, `total income USD`, `DRV income (DC) - incentives`, `Period`

---

## 🎯 Available Metrics

The dashboard supports the following metrics:

### 1. **Trips**
- **Description**: Total number of trips
- **Formula**: `SUM(trips)`
- **Column**: M (trips)

### 2. **Supply Hours**
- **Description**: Total hours online/available
- **Formula**: `SUM(supply_hours)`
- **Column**: L (supply_hours)

### 3. **Income**
- **Description**: Total gross income
- **Formula**: `SUM(income)`
- **Column**: I (income)

### 4. **Income - Incentives**
- **Description**: Net income after subtracting incentives
- **Formula**: `SUM(income) - SUM(incentive_income)`
- **Columns**: I (income) - J (incentive_income)

### 5. **GMV**
- **Description**: Gross Merchandise Value in local currency
- **Formula**: `SUM(gmv)`
- **Column**: K (gmv)

### 6. **GMV USD**
- **Description**: Gross Merchandise Value in US Dollars
- **Formula**: `SUM(GMV USD)`
- **Column**: T (GMV USD)

---

## 🔍 Filter System

The dashboard provides three global filters that apply to all metrics:

### 1. **Country** (`country_code`)
- Filter data by specific country
- Example values: `AR`, `BR`, `MX`, `CO`, etc.

### 2. **Fleet Partner** (`fleet_name`)
- Filter data by specific fleet partner
- Example values: `Autonomy`, `Partner A`, `Partner B`, etc.

### 3. **Type** (`Type`)
- Filter data by vehicle type
- ⚠️ **Case-sensitive**
- Example values: `Gasolina`, `Electrico`, `Híbrido`, etc.

---

## 📅 Date Format

### Input Format: `YYYY/WW`
- `YYYY`: 4-digit year
- `WW`: 2-digit ISO week number (01-53)

### Examples:
- `2025/01` → Week 1 of 2025
- `2025/02` → Week 2 of 2025
- `2025/52` → Week 52 of 2025

### Display Format: `YYYY Week WW`
The dashboard displays weeks as: `2025 Week 02`

---

## 📊 Calculations

### Week-over-Week (WoW) Comparison
- Compares total value of current week vs previous week
- Formula: `((Current Week - Previous Week) / Previous Week) * 100`
- Displayed as percentage change

### Summary Metrics
1. **Total Última Semana**: Sum of most recent week
2. **Promedio Última Semana**: Average per record in most recent week
3. **Total Acumulado**: Sum across all filtered weeks
4. **Promedio General**: Average across all filtered weeks

---

## 🚨 Data Cleaning

The dashboard automatically cleans numeric values:
- Removes: `$`, `,`, `"`, spaces
- Converts to float
- Missing/invalid values treated as `0`

### Examples:
| Input | Cleaned Value |
|-------|---------------|
| `"$330,121.39"` | `330121.39` |
| `25,828.00` | `25828.00` |
| `null` | `0` |
| `""` | `0` |

---

## ✅ Schema Validation

The dashboard validates your CSV on upload:

### Error Messages:

**"El archivo CSV está vacío"**
- The file has no data rows

**"Columnas faltantes: [list]"**
- Required columns are missing
- Check header names match exactly (case-sensitive)

---

## 💡 Usage Tips

1. **Column Order Doesn't Matter**
   - The dashboard uses column names, not positions
   - You can reorder columns freely

2. **Extra Columns Are OK**
   - Additional columns are ignored
   - Only required columns are processed

3. **Data Types Are Flexible**
   - Numeric columns can be strings with formatting
   - The dashboard cleans them automatically

4. **Filter Combinations**
   - All three filters can be combined
   - Selecting "Todos" shows all values for that filter

5. **Metric Selection**
   - Choose different metrics from the dropdown
   - Charts and KPIs update automatically

---

## 📁 Example CSV Structure

```csv
year_calendar_week,country_code,fleet_name,Type,income,incentive_income,gmv,supply_hours,trips,GMV USD
2025/01,AR,Autonomy,Gasolina,"$330,121.39",9000,"403,109.65",32.3,78,$392.51
2025/01,AR,Autonomy,Electrico,"$213,698.06",4000,"263,948.84",18.6,42,$257.01
2025/02,BR,Partner A,Gasolina,"$450,000.00",5000,"550,000.00",40.0,90,$450.00
```

---

## 🔧 Troubleshooting

### Issue: "Columnas faltantes"
**Solution**: Check that all required column headers are present and spelled exactly as shown above.

### Issue: "No hay datos que coincidan con los filtros"
**Solution**: Try selecting "Todos" for all filters, then narrow down one at a time.

### Issue: Charts show 0 values
**Solution**: Check that numeric columns contain valid numbers (can include $ and commas).

### Issue: Wrong date order
**Solution**: Ensure `year_calendar_week` follows YYYY/WW format exactly.

---

## 📞 Support

If you encounter issues:
1. Verify CSV follows the schema above
2. Check that column names match exactly (case-sensitive)
3. Ensure date format is YYYY/WW
4. Validate numeric columns contain valid numbers
