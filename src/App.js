import React, { useState, useCallback, useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ScatterChart, Scatter
} from 'recharts';
import { Upload, Download, Eye, TrendingUp, BarChart3, PieChart as PieIcon } from 'lucide-react';
import Papa from 'papaparse';

const ANIPDataAnalyzer = () => {
  const [data, setData] = useState([]);
  const [columns, setColumns] = useState([]);
  const [selectedColumns, setSelectedColumns] = useState({ x: '', y: '' });
  const [chartType, setChartType] = useState('bar');
  const [analysis, setAnalysis] = useState(null);

  // Styles CSS en objets JavaScript
  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #EBF4FF 0%, #E0E7FF 100%)',
      padding: '24px'
    },
    maxWidth: {
      maxWidth: '1280px',
      margin: '0 auto'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      padding: '24px',
      marginBottom: '24px'
    },
    title: {
      fontSize: '28px',
      fontWeight: 'bold',
      color: '#1F2937',
      marginBottom: '8px'
    },
    subtitle: {
      color: '#6B7280'
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '24px'
    },
    sectionTitle: {
      fontSize: '20px',
      fontWeight: '600',
      marginBottom: '16px',
      display: 'flex',
      alignItems: 'center'
    },
    input: {
      marginTop: '4px',
      display: 'block',
      width: '100%',
      fontSize: '14px',
      color: '#6B7280',
      padding: '8px 12px',
      border: '1px solid #D1D5DB',
      borderRadius: '6px',
      backgroundColor: 'white'
    },
    button: {
      width: '100%',
      backgroundColor: '#059669',
      color: 'white',
      padding: '8px 16px',
      borderRadius: '6px',
      border: 'none',
      cursor: 'pointer',
      transition: 'background-color 0.2s',
      fontWeight: '500'
    },
    buttonHover: {
      backgroundColor: '#047857'
    },
    select: {
      marginTop: '4px',
      display: 'block',
      width: '100%',
      border: '1px solid #D1D5DB',
      borderRadius: '6px',
      padding: '8px 12px',
      backgroundColor: 'white',
      cursor: 'pointer'
    },
    buttonGroup: {
      display: 'flex',
      gap: '8px'
    },
    chartButton: {
      flex: '1',
      padding: '8px 12px',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'all 0.2s',
      border: 'none',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '4px'
    },
    chartButtonInactive: {
      backgroundColor: '#E5E7EB',
      color: '#374151'
    },
    chartButtonActive: {
      backgroundColor: '#2563EB',
      color: 'white'
    },
    chartContainer: {
      border: '1px solid #E5E7EB',
      borderRadius: '8px',
      padding: '16px'
    },
    flexBetween: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '16px'
    },
    downloadButton: {
      display: 'flex',
      alignItems: 'center',
      backgroundColor: '#2563EB',
      color: 'white',
      padding: '8px 16px',
      borderRadius: '6px',
      border: 'none',
      cursor: 'pointer',
      gap: '8px',
      transition: 'background-color 0.2s'
    },
    analysisGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '24px'
    },
    label: {
      display: 'block',
      fontSize: '14px',
      fontWeight: '500',
      color: '#374151',
      marginBottom: '4px'
    },
    gridCols2: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '16px'
    },
    spaceY: {
      display: 'flex',
      flexDirection: 'column',
      gap: '16px'
    },
    insightsList: {
      listStyle: 'none',
      padding: 0,
      margin: 0

    },
    insightItem: {
      color: '#6B7280',
      fontSize: '14px',
      marginBottom: '4px',
      paddingLeft: '8px',
      position: 'relative'
    }
  };

  // --- Données d'exemple pour l'ANIP ---
  const sampleData = `region,annee,nouvelles_inscriptions,population,taux_couverture,age_moyen,genre_m,genre_f
Littoral,2020,45000,2800000,85.2,28.5,22500,22500
Atlantique,2020,38000,1500000,92.1,29.1,19000,19000
Ouémé,2020,42000,1200000,88.7,27.8,21000,21000
Mono,2020,28000,800000,91.3,30.2,14000,14000
Couffo,2020,25000,750000,87.9,28.9,12500,12500
Zou,2020,35000,900000,89.4,29.3,17500,17500
Collines,2020,30000,700000,86.8,28.1,15000,15000
Plateau,2020,22000,650000,90.2,29.7,11000,11000
Donga,2020,18000,550000,85.5,27.6,9000,9000
Borgou,2020,32000,1200000,88.1,28.3,16000,16000
Alibori,2020,15000,900000,84.7,27.2,7500,7500
Atacora,2020,20000,800000,86.3,28.8,10000,10000
Littoral,2021,47000,2850000,86.1,28.7,23500,23500
Atlantique,2021,39500,1520000,93.2,29.3,19750,19750
Ouémé,2021,43500,1220000,89.8,28.0,21750,21750
Mono,2021,29000,810000,92.1,30.4,14500,14500
Couffo,2021,26000,760000,88.7,29.1,13000,13000
Zou,2021,36500,920000,90.2,29.5,18250,18250
Collines,2021,31000,715000,87.6,28.3,15500,15500
Plateau,2021,23000,660000,91.0,29.9,11500,11500
Donga,2021,19000,560000,86.3,27.8,9500,9500
Borgou,2021,33500,1220000,89.0,28.5,16750,16750
Alibori,2021,16000,920000,85.6,27.4,8000,8000
Atacora,2021,21000,815000,87.1,29.0,10500,10500
Littoral,2022,48500,2900000,87.0,28.9,24250,24250
Atlantique,2022,41000,1540000,94.1,29.5,20500,20500
Ouémé,2022,45000,1240000,90.7,28.2,22500,22500
Mono,2022,30000,820000,92.9,30.6,15000,15000
Couffo,2022,27000,770000,89.5,29.3,13500,13500
Zou,2022,38000,940000,91.0,29.7,19000,19000
Collines,2022,32000,730000,88.4,28.5,16000,16000
Plateau,2022,24000,670000,91.8,30.1,12000,12000
Donga,2022,20000,570000,87.1,28.0,10000,10000
Borgou,2022,35000,1240000,89.8,28.7,17500,17500
Alibori,2022,17000,940000,86.4,27.6,8500,8500
Atacora,2022,22000,830000,87.9,29.2,11000,11000`;

  // --- Analyse des données ---
  const generateAnalysis = useCallback((dataset) => {
    if (dataset.length === 0) return;
    const numericColumns = columns.filter(col => typeof dataset[0][col] === 'number');
    const insights = {
      totalRecords: dataset.length,
      numericColumns: numericColumns.length,
      insights: []
    };

    if (dataset[0].nouvelles_inscriptions) {
      const totalInscriptions = dataset.reduce((sum, row) => sum + (row.nouvelles_inscriptions || 0), 0);
      const avgInscriptions = totalInscriptions / dataset.length;
      insights.insights.push(`Total des nouvelles inscriptions: ${totalInscriptions.toLocaleString()}`);
      insights.insights.push(`Moyenne par région: ${Math.round(avgInscriptions).toLocaleString()}`);
    }
    if (dataset[0].taux_couverture) {
      const avgCouverture = dataset.reduce((sum, row) => sum + (row.taux_couverture || 0), 0) / dataset.length;
      insights.insights.push(`Taux de couverture moyen: ${avgCouverture.toFixed(1)}%`);
    }
    if (dataset[0].region) {
      const regions = [...new Set(dataset.map(row => row.region))];
      insights.insights.push(`Nombre de régions analysées: ${regions.length}`);
    }
    setAnalysis(insights);
  }, [columns]);

  // --- Chargement des données d'exemple ---
  const loadSampleData = useCallback(() => {
    Papa.parse(sampleData, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        setData(results.data);
        setColumns(Object.keys(results.data[0] || {}));
        setSelectedColumns({ x: 'region', y: 'nouvelles_inscriptions' });
        generateAnalysis(results.data);
      }
    });
  }, [sampleData, generateAnalysis]);

  // --- Upload CSV utilisateur ---
  const handleFileUpload = useCallback((event) => {
    const file = event.target.files[0];
    if (file && file.type === 'text/csv') {
      Papa.parse(file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => {
          setData(results.data);
          setColumns(Object.keys(results.data[0] || {}));
          if (results.data.length > 0) {
            const cols = Object.keys(results.data[0]);
            setSelectedColumns({ x: cols[0], y: cols[1] });
            generateAnalysis(results.data);
          }
        }
      });
    }
  }, [generateAnalysis]);

  // --- Préparation des données pour le graphique ---
  const chartData = useMemo(() => {
    if (!data.length || !selectedColumns.x || !selectedColumns.y) return [];

    if (chartType === 'pie') {
      const aggregated = {};
      data.forEach(row => {
        const key = row[selectedColumns.x];
        const value = row[selectedColumns.y] || 0;
        aggregated[key] = (aggregated[key] || 0) + value;
      });
      return Object.entries(aggregated).map(([name, value]) => ({ name, value }));
    }

    return data.map(row => ({
      [selectedColumns.x]: row[selectedColumns.x],
      [selectedColumns.y]: row[selectedColumns.y] || 0,
      ...row
    }));
  }, [data, selectedColumns, chartType]);

  const colors = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7300'];

  const renderChart = () => {
    if (!chartData.length) return <div style={{color: '#6B7280'}}>Aucune donnée à afficher</div>;

    switch (chartType) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={selectedColumns.x} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey={selectedColumns.y} fill="#0088FE" />
            </BarChart>
          </ResponsiveContainer>
        );
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={selectedColumns.x} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey={selectedColumns.y} stroke="#0088FE" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        );
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        );
      case 'scatter':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <ScatterChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={selectedColumns.x} />
              <YAxis dataKey={selectedColumns.y} />
              <Tooltip />
              <Scatter dataKey={selectedColumns.y} fill="#0088FE" />
            </ScatterChart>
          </ResponsiveContainer>
        );
      default:
        return null;
    }
  };

  const downloadCSV = () => {
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'anip_data_analysis.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // --- JSX final ---
  return (
    <div style={styles.container}>
      <div style={styles.maxWidth}>
        {/* En-tête */}
        <div style={styles.card}>
          <h1 style={styles.title}>ANIP Challenge - Analyseur de Données</h1>
          <p style={styles.subtitle}>Journée Internationale de l'Identité - Challenge 1: Visualisation de Données</p>
        </div>

        {/* Zone d'upload et contrôles */}
        <div style={styles.card}>
          <div style={styles.grid}>
            <div>
              <h2 style={styles.sectionTitle}>
                <Upload style={{marginRight: '8px'}} size={20} />
                Import des Données
              </h2>
              <div style={styles.spaceY}>
                <label style={styles.label}>
                  Fichier CSV
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    style={styles.input}
                  />
                </label>
                <button
                  onClick={loadSampleData}
                  style={styles.button}
                  onMouseOver={(e) => e.target.style.backgroundColor = styles.buttonHover.backgroundColor}
                  onMouseOut={(e) => e.target.style.backgroundColor = styles.button.backgroundColor}
                >
                  Charger les données d'exemple ANIP
                </button>
              </div>
            </div>

            <div>
              <h2 style={styles.sectionTitle}>
                <Eye style={{marginRight: '8px'}} size={20} />
                Configuration
              </h2>
              <div style={styles.spaceY}>
                <div style={styles.gridCols2}>
                  <div>
                    <label style={styles.label}>Axe X</label>
                    <select
                      value={selectedColumns.x}
                      onChange={(e) => setSelectedColumns(prev => ({ ...prev, x: e.target.value }))}
                      style={styles.select}
                    >
                      {columns.map(col => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={styles.label}>Axe Y</label>
                    <select
                      value={selectedColumns.y}
                      onChange={(e) => setSelectedColumns(prev => ({ ...prev, y: e.target.value }))}
                      style={styles.select}
                    >
                      {columns.map(col => (
                        <option key={col} value={col}>{col}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={styles.buttonGroup}>
                  <button
                    onClick={() => setChartType('bar')}
                    style={{
                      ...styles.chartButton,
                      ...(chartType === 'bar' ? styles.chartButtonActive : styles.chartButtonInactive)
                    }}
                  >
                    <BarChart3 size={16} />
                    Barres
                  </button>
                  <button
                    onClick={() => setChartType('line')}
                    style={{
                      ...styles.chartButton,
                      ...(chartType === 'line' ? styles.chartButtonActive : styles.chartButtonInactive)
                    }}
                  >
                    <TrendingUp size={16} />
                    Ligne
                  </button>
                  <button
                    onClick={() => setChartType('pie')}
                    style={{
                      ...styles.chartButton,
                      ...(chartType === 'pie' ? styles.chartButtonActive : styles.chartButtonInactive)
                    }}
                  >
                    <PieIcon size={16} />
                    Secteurs
                  </button>
                  <button
                    onClick={() => setChartType('scatter')}
                    style={{
                      ...styles.chartButton,
                      ...(chartType === 'scatter' ? styles.chartButtonActive : styles.chartButtonInactive)
                    }}
                  >
                    Scatter
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Graphique principal */}
        <div style={styles.card}>
          <div style={styles.flexBetween}>
            <h2 style={styles.sectionTitle}>Visualisation</h2>
            {data.length > 0 && (
              <button
                onClick={downloadCSV}
                style={styles.downloadButton}
                onMouseOver={(e) => e.target.style.backgroundColor = '#1D4ED8'}
                onMouseOut={(e) => e.target.style.backgroundColor = '#2563EB'}
              >
                <Download size={16} />
                Exporter CSV
              </button>
            )}
          </div>
          <div style={styles.chartContainer}>
            {renderChart()}
          </div>
        </div>

        {/* Analyse automatique */}
        {analysis && (
          <div style={styles.card}>
            <h2 style={styles.sectionTitle}>
              <TrendingUp style={{marginRight: '8px'}} size={20} />
              Analyse Automatique
            </h2>
            <div style={styles.analysisGrid}>
              <div>
                <h3 style={{fontWeight: '600', marginBottom: '8px'}}>Statistiques Générales</h3>
                <p style={{color: '#6B7280'}}>Nombre d'enregistrements: {analysis.totalRecords}</p>
                <p style={{color: '#6B7280'}}>Colonnes numériques: {analysis.numericColumns}</p>
              </div>
              <div>
                <h3 style={{fontWeight: '600', marginBottom: '8px'}}>Insights Clés</h3>
                <ul style={styles.insightsList}>
                  {analysis.insights.map((insight, index) => (
                    <li key={index} style={styles.insightItem}>• {insight}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ANIPDataAnalyzer;