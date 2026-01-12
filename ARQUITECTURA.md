# Arquitectura del Dashboard CSV

## Estructura del Proyecto

```
csv-dashboard/
├── src/
│   ├── components/          # Componentes React
│   │   ├── Dashboard.jsx    # Componente principal - orquestador
│   │   ├── Dashboard.css    # Estilos del dashboard
│   │   ├── MetricCard.jsx   # Componente de tarjeta de métricas
│   │   ├── MetricCard.css   # Estilos de tarjetas
│   │   ├── Charts.jsx       # Componentes de gráficas (Line & Bar)
│   │   └── Charts.css       # Estilos de gráficas
│   ├── utils/
│   │   └── dataProcessor.js # Lógica de transformación de datos
│   ├── App.jsx              # Punto de entrada de React
│   ├── main.jsx             # Renderizado de React
│   └── index.css            # Estilos globales
├── package.json             # Dependencias del proyecto
├── vite.config.js           # Configuración de Vite
├── index.html               # HTML principal
├── sample-data.csv          # Datos de ejemplo
└── README.md                # Documentación de uso
```

## Flujo de Datos Completo

### 1. Carga del Archivo (File Upload)

```
Usuario selecciona CSV
        ↓
[handleFileUpload en Dashboard.jsx]
        ↓
[parseCSV() en dataProcessor.js]
        ↓
Papa.parse() → Array de objetos
```

**Entrada**: Archivo CSV
**Salida**: Array de objetos JavaScript

```javascript
// Ejemplo de salida
[
  { fecha: "2024-01-01", ventas: 150, categoria: "Producto A" },
  { fecha: "2024-01-02", ventas: 200, categoria: "Producto A" },
  ...
]
```

### 2. Detección de Columnas (Column Detection)

```
Array de datos raw
        ↓
[detectColumns() en dataProcessor.js]
        ↓
Analiza tipos de datos
        ↓
Clasifica columnas
```

**Lógica**:
- **Fecha**: Detecta formatos tipo `YYYY-MM-DD`, `DD/MM/YYYY`
- **Métricas**: Columnas con valores numéricos
- **Categorías**: Columnas con valores de texto

**Salida**:
```javascript
{
  dateColumn: "fecha",
  metricColumns: ["ventas"],
  categoryColumns: ["categoria"]
}
```

### 3. Agrupación Semanal (Week Grouping)

```
Raw data + Columnas detectadas
        ↓
[groupByWeek() en dataProcessor.js]
        ↓
Parsea fechas → startOfWeek()
        ↓
Agrupa por semana + categoría
        ↓
Acumula totales y conteos
```

**Proceso detallado**:
1. Cada fecha se convierte a Date object
2. Se calcula el inicio de semana (lunes por defecto)
3. Se usa como key: `YYYY-MM-DD` del lunes de esa semana
4. Se agrupa por `weekKey` + `category`
5. Se acumulan: total, count, values[]

**Salida**:
```javascript
{
  "2024-01-01": {
    "Producto A": {
      total: 530,
      count: 3,
      values: [150, 200, 180]
    },
    "Producto B": {
      total: 630,
      count: 4,
      values: [220, 190, 175, 45]
    }
  },
  "2024-01-08": { ... }
}
```

### 4. Cálculo de Métricas WoW (Week-over-Week)

```
Datos agrupados por semana
        ↓
[calculateWeeklyMetrics() en dataProcessor.js]
        ↓
Para cada semana:
  - Calcula promedio
  - Compara con semana anterior
  - Calcula % de cambio
```

**Proceso**:
1. Ordena semanas cronológicamente
2. Para cada semana calcula:
   - `average = total / count`
   - `weekOverWeekChange = average - previousAverage`
   - `weekOverWeekPercentage = (change / previousAverage) * 100`

**Salida**:
```javascript
[
  {
    week: "2024-01-01",
    weekLabel: "Jan 01, 2024",
    category: "Producto A",
    total: 530,
    average: 176.67,
    count: 3,
    weekOverWeekChange: null,          // Primera semana
    weekOverWeekPercentage: null
  },
  {
    week: "2024-01-08",
    weekLabel: "Jan 08, 2024",
    category: "Producto A",
    total: 895,
    average: 223.75,
    count: 4,
    weekOverWeekChange: 47.08,
    weekOverWeekPercentage: 26.65      // 26.65% de crecimiento
  },
  ...
]
```

### 5. Filtrado (User Filters)

```
Métricas calculadas
        ↓
[filterMetrics() en dataProcessor.js]
        ↓
Aplica filtros de usuario:
  - Rango de fechas
  - Categoría seleccionada
```

**Lógica**:
- Si `startDate` está definido: `metricDate >= startDate`
- Si `endDate` está definido: `metricDate <= endDate`
- Si `category` != "all": `metric.category === category`

### 6. Preparación para Gráficas (Chart Data)

```
Métricas filtradas
        ↓
[prepareChartData() en Dashboard.jsx]
        ↓
Formatea para Chart.js
```

**Transformación**:
```javascript
// Si hay múltiples categorías
{
  labels: ["Jan 01, 2024", "Jan 08, 2024", "Jan 15, 2024"],
  datasets: [
    {
      label: "Producto A",
      data: [176.67, 223.75, 260.00]
    },
    {
      label: "Producto B",
      data: [157.50, 210.00, 245.00]
    }
  ]
}
```

### 7. Renderizado (UI Components)

```
Chart Data + Summary Metrics
        ↓
React Components
        ↓
├─ MetricCard × 4 (KPIs)
├─ LineChart (Tendencia)
└─ BarChart (Comparación)
```

## Componentes y Responsabilidades

### Dashboard.jsx (Orquestador)
- **Responsabilidad**: Coordinación general
- **Estado**:
  - `rawData`: Datos del CSV parseado
  - `columns`: Columnas detectadas
  - `metrics`: Métricas calculadas WoW
  - `filteredMetrics`: Métricas después de filtros
  - `selectedMetric`: Métrica actual seleccionada
  - `selectedCategory`: Categoría actual filtrada

- **Funciones clave**:
  - `handleFileUpload()`: Procesa archivo CSV
  - `processData()`: Pipeline de transformación
  - `getSummaryMetrics()`: Calcula KPIs principales
  - `prepareChartData()`: Formatea para Chart.js

### MetricCard.jsx (KPI Display)
- **Responsabilidad**: Mostrar una métrica individual
- **Props**:
  - `title`: Nombre de la métrica
  - `value`: Valor numérico
  - `change`: Cambio absoluto
  - `changePercentage`: Cambio porcentual WoW
  - `format`: "number" o "currency"

- **Lógica**:
  - Formatea números con `Intl.NumberFormat`
  - Calcula color según cambio (positivo/negativo)
  - Muestra icono de flecha (↑/↓/→)

### Charts.jsx (Visualizations)
- **Responsabilidad**: Renderizar gráficas
- **Componentes**:
  - `LineChart`: Tendencias a lo largo del tiempo
  - `BarChart`: Comparaciones lado a lado

- **Configuración**:
  - Colores predefinidos (8 colores)
  - Tooltips personalizados
  - Responsive y mantainAspectRatio
  - Animaciones suaves

### dataProcessor.js (Business Logic)
- **Responsabilidad**: Toda la lógica de transformación
- **Funciones**:
  1. `parseCSV()`: Papa.parse wrapper
  2. `detectColumns()`: Análisis de tipos
  3. `groupByWeek()`: Agrupación temporal
  4. `calculateWeeklyMetrics()`: Cálculos WoW
  5. `getUniqueCategories()`: Extrae categorías únicas
  6. `filterMetrics()`: Aplica filtros de usuario

## Tecnologías y Decisiones

### React 18
- **Por qué**: Framework moderno, hooks para estado
- **Hooks usados**:
  - `useState`: Manejo de estado
  - `useEffect`: Side effects (re-cálculo al cambiar filtros)

### Chart.js + react-chartjs-2
- **Por qué**: Librería madura, bien documentada, flexible
- **Alternativas consideradas**: Recharts, Victory, D3
- **Ventajas**: Configuración simple, buen rendimiento

### PapaParse
- **Por qué**: Parser CSV robusto, maneja edge cases
- **Características**:
  - Header detection automático
  - Dynamic typing (convierte números)
  - Skip empty lines

### date-fns
- **Por qué**: Librería moderna, modular, tree-shakeable
- **Funciones usadas**:
  - `parseISO()`: Parseo de fechas ISO
  - `startOfWeek()`: Obtener inicio de semana
  - `format()`: Formateo de fechas para display

### Vite
- **Por qué**: Build tool moderno, rápido, HMR excelente
- **Ventajas sobre CRA**: Tiempo de inicio 10-20x más rápido

## Puntos de Extensión

### Agregar nuevas visualizaciones
1. Importar componente de Chart.js
2. Registrar en `ChartJS.register()`
3. Crear función en `Charts.jsx`

### Agregar nuevos filtros
1. Agregar estado en `Dashboard.jsx`
2. Actualizar `filterMetrics()` en `dataProcessor.js`
3. Agregar UI en `.filters-section`

### Personalizar métricas
1. Modificar cálculos en `calculateWeeklyMetrics()`
2. Agregar nuevos campos al objeto de métricas
3. Actualizar `MetricCard` para mostrar nuevos campos

### Cambiar agrupación temporal
Modificar `getWeekKey()` en `dataProcessor.js`:
```javascript
// Para agrupar por mes
const getMonthKey = (date) => {
  return format(startOfMonth(date), 'yyyy-MM-dd');
};
```

## Performance Considerations

- **Parseo CSV**: O(n) - lineal con número de filas
- **Agrupación**: O(n) - un solo pass por los datos
- **Cálculo WoW**: O(w) - w = número de semanas
- **Renderizado**: Chart.js usa canvas (mejor que SVG para muchos datos)

## Limitaciones Actuales

1. **Memoria**: Todo el CSV se carga en memoria
2. **Filtros de fecha**: No hay date pickers (pendiente)
3. **Export**: No hay opción de exportar gráficas
4. **Múltiples métricas**: Solo se puede ver una métrica a la vez

## Mejoras Futuras

1. **Date Range Picker**: Filtro visual de fechas
2. **Export to Image**: Descargar gráficas como PNG
3. **Multi-metric View**: Comparar varias métricas
4. **Table View**: Vista de tabla con datos raw
5. **Streaming CSV**: Para archivos muy grandes
6. **Save/Load State**: Persistir configuración en localStorage
