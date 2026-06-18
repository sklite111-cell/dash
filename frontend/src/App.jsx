import { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, AreaChart, Area } from 'recharts';
import './App.css';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [activeTab, setActiveTab] = useState('gold');
  const [marketData, setMarketData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    fetchMarketData();
    const interval = setInterval(fetchMarketData, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, [activeTab]);

  const fetchMarketData = async () => {
    try {
      setLoading(true);
      const endpoint = activeTab === 'gold' ? '/gold' : '/silver';
      const response = await axios.get(`${API_BASE_URL}${endpoint}`);
      setMarketData(response.data);
      setLastUpdated(new Date(response.data.updated_at));
      setError(null);
    } catch (err) {
      setError('Failed to fetch market data. Ensure the backend server is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price, symbol) => {
    if (!price) return '-';
    return symbol === 'SI' ? `$${price.toFixed(2)}` : `$${price.toFixed(2)}`;
  };

  const formatChange = (change, changePercent) => {
    if (change === undefined || changePercent === undefined) return '-';
    const sign = change >= 0 ? '+' : '';
    const colorClass = change >= 0 ? 'positive' : 'negative';
    return (
      <span className={`change ${colorClass}`}>
        {sign}{change.toFixed(2)} ({sign}{changePercent.toFixed(2)}%)
      </span>
    );
  };

  const prepareChartData = (candles) => {
    if (!candles) return [];
    return candles.map(candle => ({
      time: new Date(candle.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      price: candle.close,
      high: candle.high,
      low: candle.low,
      volume: candle.volume
    }));
  };

  const prepareGammaData = (gammaLevels) => {
    if (!gammaLevels) return [];
    return gammaLevels.map(level => ({
      strike: level.strike,
      gamma: level.gamma,
      callOI: level.call_oi,
      putOI: level.put_oi
    }));
  };

  if (loading && !marketData) {
    return (
      <div className="app loading">
        <div className="spinner"></div>
        <p>Loading market data...</p>
      </div>
    );
  }

  if (error && !marketData) {
    return (
      <div className="app error">
        <h2>Error</h2>
        <p>{error}</p>
      </div>
    );
  }

  const chartData = prepareChartData(marketData?.candles);
  const gammaData = prepareGammaData(marketData?.gamma_levels);
  const keyLevels = marketData?.key_levels || {};

  return (
    <div className="app">
      <header className="app-header">
        <h1>📊 SpotGamma Hiro Clone</h1>
        <p className="subtitle">COMEX Gold & Silver Gamma Exposure Analysis</p>
        {lastUpdated && (
          <p className="last-updated">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </p>
        )}
      </header>

      <nav className="tabs">
        <button
          className={`tab ${activeTab === 'gold' ? 'active' : ''}`}
          onClick={() => setActiveTab('gold')}
        >
          🥇 Gold (GC)
        </button>
        <button
          className={`tab ${activeTab === 'silver' ? 'active' : ''}`}
          onClick={() => setActiveTab('silver')}
        >
          🥈 Silver (SI)
        </button>
      </nav>

      <main className="dashboard">
        {/* Price Overview */}
        <section className="card price-overview">
          <h2>{marketData?.name}</h2>
          <div className="price-display">
            <span className="current-price">
              {formatPrice(marketData?.current_price, marketData?.symbol)}
            </span>
            {formatChange(marketData?.change, marketData?.change_percent)}
          </div>
        </section>

        {/* Key Gamma Levels */}
        <section className="card key-levels">
          <h3>Key Gamma Levels</h3>
          <div className="levels-grid">
            <div className="level-item">
              <span className="label">Zero Gamma (Flip)</span>
              <span className="value">
                {keyLevels.flip_level ? formatPrice(keyLevels.flip_level, marketData?.symbol) : 'N/A'}
              </span>
            </div>
            <div className="level-item call">
              <span className="label">Max Call Gamma</span>
              <span className="value">
                {keyLevels.max_call_gamma?.strike ? formatPrice(keyLevels.max_call_gamma.strike, marketData?.symbol) : 'N/A'}
              </span>
              <span className="subvalue">Gamma: {keyLevels.max_call_gamma?.gamma?.toFixed(0)}</span>
            </div>
            <div className="level-item put">
              <span className="label">Max Put Gamma</span>
              <span className="value">
                {keyLevels.max_put_gamma?.strike ? formatPrice(keyLevels.max_put_gamma.strike, marketData?.symbol) : 'N/A'}
              </span>
              <span className="subvalue">Gamma: {keyLevels.max_put_gamma?.gamma?.toFixed(0)}</span>
            </div>
          </div>
        </section>

        {/* Price Chart */}
        <section className="card chart-section full-width">
          <h3>Price Chart (24h)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="time" stroke="#888" />
              <YAxis domain={['auto', 'auto']} stroke="#888" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #333' }}
                labelStyle={{ color: '#fff' }}
              />
              <ReferenceLine 
                y={marketData?.current_price} 
                stroke="#ff6b6b" 
                strokeDasharray="3 3"
                label={{ value: 'Current', position: 'right', fill: '#ff6b6b' }}
              />
              {keyLevels.flip_level && (
                <ReferenceLine 
                  y={keyLevels.flip_level} 
                  stroke="#4ecdc4" 
                  strokeDasharray="3 3"
                  label={{ value: 'Flip Level', position: 'right', fill: '#4ecdc4' }}
                />
              )}
              <Area 
                type="monotone" 
                dataKey="price" 
                stroke="#8884d8" 
                fillOpacity={1} 
                fill="url(#colorPrice)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </section>

        {/* Gamma Exposure Chart */}
        <section className="card chart-section full-width">
          <h3>Gamma Exposure by Strike</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={gammaData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="strike" stroke="#888" tickFormatter={(val) => val.toFixed(0)} />
              <YAxis stroke="#888" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #333' }}
                labelStyle={{ color: '#fff' }}
                formatter={(value, name) => [value.toFixed(0), name]}
              />
              <ReferenceLine y={0} stroke="#666" />
              <Line 
                type="monotone" 
                dataKey="gamma" 
                stroke="#4ecdc4" 
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </section>

        {/* Open Interest Comparison */}
        <section className="card chart-section full-width">
          <h3>Open Interest: Calls vs Puts</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={gammaData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="strike" stroke="#888" tickFormatter={(val) => val.toFixed(0)} />
              <YAxis stroke="#888" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid #333' }}
                labelStyle={{ color: '#fff' }}
                formatter={(value, name) => [value.toLocaleString(), name]}
              />
              <ReferenceLine y={0} stroke="#666" />
              <Line 
                type="monotone" 
                dataKey="callOI" 
                stroke="#ff6b6b" 
                strokeWidth={2}
                dot={false}
                name="Call OI"
              />
              <Line 
                type="monotone" 
                dataKey="putOI" 
                stroke="#4ecdc4" 
                strokeWidth={2}
                dot={false}
                name="Put OI"
              />
            </LineChart>
          </ResponsiveContainer>
        </section>
      </main>

      <footer className="app-footer">
        <p>⚠️ This is a simulation tool for educational purposes only. Not financial advice.</p>
        <p>Data updates every 5 seconds • Built with React + Recharts</p>
      </footer>
    </div>
  );
}

export default App;
