# SpotGamma Hiro Clone

A clone of the SpotGamma Hiro tool for COMEX Gold and Silver gamma exposure analysis.

## Features

- 🥇 **COMEX Gold (GC)** real-time price tracking
- 🥈 **COMEX Silver (SI)** real-time price tracking
- 📊 Interactive candlestick charts (24-hour data)
- 📈 Gamma exposure visualization by strike price
- 🎯 Key gamma levels identification:
  - Zero Gamma (Flip Level)
  - Max Call Gamma (Resistance)
  - Max Put Gamma (Support)
- 🔄 Auto-refresh every 5 seconds

## Architecture

- **Backend**: Python Flask API with simulated market data generator
- **Frontend**: HTML/CSS/JavaScript with Plotly.js for charts
- **Data**: Simulated COMEX Gold and Silver trading data with gamma exposure

## Quick Start

### 1. Install Dependencies

```bash
cd /workspace/spotgamma-hiro/backend
pip install -r requirements.txt
```

### 2. Start the Backend Server

```bash
python data_generator.py
```

The API server will start on `http://localhost:5000`

Available endpoints:
- `GET /api/market-data` - All market data
- `GET /api/gold` - Gold market data
- `GET /api/silver` - Silver market data
- `GET /api/health` - Health check

### 3. Open the Frontend

Open `frontend/index.html` in your web browser, or serve it with a simple HTTP server:

```bash
cd /workspace/spotgamma-hiro/frontend
python -m http.server 8080
```

Then navigate to `http://localhost:8080`

## API Response Format

### Gold/Silver Market Data

```json
{
  "symbol": "GC",
  "name": "COMEX Gold",
  "current_price": 2030.50,
  "change": 0.50,
  "change_percent": 0.02,
  "candles": [
    {
      "timestamp": "2024-01-01T00:00:00",
      "open": 2030.00,
      "high": 2032.00,
      "low": 2028.00,
      "close": 2030.50,
      "volume": 15000
    }
  ],
  "gamma_levels": [
    {
      "strike": 2020.00,
      "gamma": 3500.00,
      "call_oi": 25000,
      "put_oi": 15000
    }
  ],
  "key_levels": {
    "max_call_gamma": {...},
    "max_put_gamma": {...},
    "zero_gamma": {...},
    "flip_level": 2025.00
  },
  "updated_at": "2024-01-01T12:00:00"
}
```

## How It Works

### Data Generator

The Python backend simulates realistic market data:
- **Price Movement**: Random walk with volatility appropriate for each metal
- **OHLCV Data**: 24 hours of 15-minute candlestick data
- **Gamma Levels**: Simulated options gamma exposure at various strike prices
- **Key Levels**: Automatically calculated support/resistance based on gamma

### Frontend Dashboard

- **Market Selector**: Switch between Gold and Silver
- **Price Display**: Current price with change indicators
- **Candlestick Chart**: 24-hour price action
- **Gamma Chart**: Bar chart showing gamma exposure by strike
- **Key Levels Panel**: Important gamma levels for trading decisions

## Customization

You can modify the following in `backend/data_generator.py`:

- `gold_base_price`: Starting price for Gold
- `silver_base_price`: Starting price for Silver
- `volatility`: Price movement volatility
- Gamma level step sizes and ranges

## Disclaimer

This is a **simulation/demo tool** using generated data. It is NOT connected to real market data and should NOT be used for actual trading decisions. For real trading, use official market data sources.
