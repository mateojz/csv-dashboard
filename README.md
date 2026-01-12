# CSV Dashboard - Análisis Week-over-Week

Dashboard interactivo para visualizar y analizar datos CSV con métricas semanales y comparaciones week-over-week.

## Características

- **Carga de CSV**: Sube archivos CSV con detección automática de columnas
- **Agrupación Semanal**: Agrupa datos automáticamente por semana
- **Visualizaciones**: Gráficas de líneas y barras interactivas
- **Métricas Clave**:
  - Totales semanales
  - Promedios semanales
  - Variación porcentual vs semana anterior
- **Filtros**: Por métrica y categoría
- **Responsive**: Diseño adaptable a dispositivos móviles

## Estructura del Proyecto

```
csv-dashboard/
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx       # Componente principal
│   │   ├── Dashboard.css
│   │   ├── MetricCard.jsx      # Cards de métricas
│   │   ├── MetricCard.css
│   │   ├── Charts.jsx          # Gráficas (Line y Bar)
│   │   └── Charts.css
│   ├── utils/
│   │   └── dataProcessor.js    # Lógica de parseo y transformación
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── package.json
├── vite.config.js
├── index.html
├── sample-data.csv             # Datos de ejemplo
└── README.md
```

## Requisitos del CSV

Tu archivo CSV debe contener **al menos**:

1. **Una columna de fecha** (formatos soportados):
   - `YYYY-MM-DD` (ej: 2024-01-15)
   - `DD/MM/YYYY` (ej: 15/01/2024)
   - `MM/DD/YYYY` (ej: 01/15/2024)

2. **Una o más columnas numéricas** (métricas):
   - Ventas, ingresos, usuarios, conversiones, etc.

3. **Opcionalmente, una columna categórica**:
   - Producto, región, campaña, etc.

### Ejemplo de CSV válido:

```csv
fecha,ventas,categoria
2024-01-01,150,Producto A
2024-01-02,200,Producto A
2024-01-03,180,Producto B
```

## Instalación

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Construir para producción
npm run build
```

## Uso

1. **Inicia el servidor**: `npm run dev`
2. **Abre el navegador**: http://localhost:5173
3. **Carga tu CSV**: Click en "Cargar archivo CSV"
4. **Explora los datos**:
   - Selecciona la métrica a analizar
   - Filtra por categoría (si existe)
   - Revisa las métricas semanales en los cards
   - Analiza las tendencias en las gráficas

## Flujo de Datos

```
CSV File
   ↓
[parseCSV] → Raw Data Array
   ↓
[detectColumns] → Identifica columnas (fecha, métricas, categorías)
   ↓
[groupByWeek] → Agrupa datos por semana
   ↓
[calculateWeeklyMetrics] → Calcula totales, promedios, WoW%
   ↓
[filterMetrics] → Aplica filtros de usuario
   ↓
[prepareChartData] → Formatea para Chart.js
   ↓
Dashboard Render (Cards + Gráficas)
```

## Tecnologías Utilizadas

- **React 18** - Framework de UI
- **Vite** - Build tool y dev server
- **Chart.js + react-chartjs-2** - Visualizaciones
- **PapaParse** - Parseo de CSV
- **date-fns** - Manipulación de fechas

## Personalización

### Cambiar colores de gráficas

Edita el array `COLORS` en `src/components/Charts.jsx`:

```javascript
const COLORS = [
  '#3b82f6', // azul
  '#10b981', // verde
  // ... agrega más colores
];
```

### Modificar formato de números

Edita la función `formatValue` en `src/components/MetricCard.jsx`

### Ajustar agrupación semanal

Modifica `weekStartsOn` en `src/utils/dataProcessor.js`:

```javascript
// Cambiar inicio de semana (0 = Domingo, 1 = Lunes)
const weekStart = startOfWeek(date, { weekStartsOn: 1 });
```

## Ejemplo de Uso

Se incluye `sample-data.csv` con datos de ejemplo. Cárgalo para ver el dashboard en acción.

## Soporte

Para reportar problemas o sugerencias, abre un issue en el repositorio.

## Licencia

MIT
