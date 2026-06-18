"""
SpotGamma Hiro Clone - Data Generator
Generates realistic COMEX Gold and Silver trading data with options gamma exposure
"""

import random
import math
from datetime import datetime, timedelta
from typing import Dict, List
import json

class MarketDataGenerator:
    """Generates realistic market data for COMEX Gold and Silver"""
    
    def __init__(self):
        # Base prices (approximate real values)
        self.gold_base_price = 2030.0  # USD per ounce
        self.silver_base_price = 23.50  # USD per ounce
        
        # Current prices (will fluctuate)
        self.gold_current = self.gold_base_price
        self.silver_current = self.silver_base_price
        
        # Gamma exposure levels (simulated)
        self.gamma_levels = {
            'gold': self._generate_gamma_levels(self.gold_base_price, 10),
            'silver': self._generate_gamma_levels(self.silver_base_price, 0.5)
        }
        
    def _generate_gamma_levels(self, base_price: float, step: float) -> List[Dict]:
        """Generate gamma exposure levels around current price"""
        levels = []
        for i in range(-10, 11):
            strike = base_price + (i * step)
            # Simulate gamma exposure (positive = support, negative = resistance)
            gamma_exposure = random.uniform(-5000, 5000)
            levels.append({
                'strike': round(strike, 2),
                'gamma': round(gamma_exposure, 2),
                'call_oi': random.randint(1000, 50000),
                'put_oi': random.randint(1000, 50000)
            })
        return sorted(levels, key=lambda x: x['strike'])
    
    def _simulate_price_movement(self, current_price: float, volatility: float = 0.002) -> float:
        """Simulate realistic price movement using random walk"""
        change_percent = random.gauss(0, volatility)
        new_price = current_price * (1 + change_percent)
        return round(new_price, 2)
    
    def generate_gold_data(self) -> Dict:
        """Generate comprehensive Gold market data"""
        self.gold_current = self._simulate_price_movement(self.gold_current)
        
        # Generate OHLCV data for chart
        candles = []
        base_time = datetime.now() - timedelta(hours=24)
        
        for i in range(96):  # 15-minute intervals for 24 hours
            timestamp = base_time + timedelta(minutes=15*i)
            open_price = self.gold_current * (1 + random.uniform(-0.001, 0.001))
            close_price = self.gold_current * (1 + random.uniform(-0.001, 0.001))
            high_price = max(open_price, close_price) * (1 + random.uniform(0, 0.002))
            low_price = min(open_price, close_price) * (1 - random.uniform(0, 0.002))
            volume = random.randint(1000, 50000)
            
            candles.append({
                'timestamp': timestamp.isoformat(),
                'open': round(open_price, 2),
                'high': round(high_price, 2),
                'low': round(low_price, 2),
                'close': round(close_price, 2),
                'volume': volume
            })
        
        # Update gamma levels periodically
        if random.random() < 0.1:
            self.gamma_levels['gold'] = self._generate_gamma_levels(self.gold_current, 10)
        
        # Calculate key gamma levels
        max_call_gamma = max(self.gamma_levels['gold'], key=lambda x: x['gamma'])
        max_put_gamma = min(self.gamma_levels['gold'], key=lambda x: x['gamma'])
        zero_gamma = next((level for level in self.gamma_levels['gold'] if abs(level['gamma']) < 100), None)
        
        return {
            'symbol': 'GC',
            'name': 'COMEX Gold',
            'current_price': self.gold_current,
            'change': round(self.gold_current - self.gold_base_price, 2),
            'change_percent': round((self.gold_current - self.gold_base_price) / self.gold_base_price * 100, 2),
            'candles': candles,
            'gamma_levels': self.gamma_levels['gold'],
            'key_levels': {
                'max_call_gamma': max_call_gamma,
                'max_put_gamma': max_put_gamma,
                'zero_gamma': zero_gamma,
                'flip_level': zero_gamma['strike'] if zero_gamma else None
            },
            'updated_at': datetime.now().isoformat()
        }
    
    def generate_silver_data(self) -> Dict:
        """Generate comprehensive Silver market data"""
        self.silver_current = self._simulate_price_movement(self.silver_current, 0.003)
        
        # Generate OHLCV data for chart
        candles = []
        base_time = datetime.now() - timedelta(hours=24)
        
        for i in range(96):  # 15-minute intervals for 24 hours
            timestamp = base_time + timedelta(minutes=15*i)
            open_price = self.silver_current * (1 + random.uniform(-0.002, 0.002))
            close_price = self.silver_current * (1 + random.uniform(-0.002, 0.002))
            high_price = max(open_price, close_price) * (1 + random.uniform(0, 0.003))
            low_price = min(open_price, close_price) * (1 - random.uniform(0, 0.003))
            volume = random.randint(5000, 100000)
            
            candles.append({
                'timestamp': timestamp.isoformat(),
                'open': round(open_price, 2),
                'high': round(high_price, 2),
                'low': round(low_price, 2),
                'close': round(close_price, 2),
                'volume': volume
            })
        
        # Update gamma levels periodically
        if random.random() < 0.1:
            self.gamma_levels['silver'] = self._generate_gamma_levels(self.silver_current, 0.5)
        
        # Calculate key gamma levels
        max_call_gamma = max(self.gamma_levels['silver'], key=lambda x: x['gamma'])
        max_put_gamma = min(self.gamma_levels['silver'], key=lambda x: x['gamma'])
        zero_gamma = next((level for level in self.gamma_levels['silver'] if abs(level['gamma']) < 50), None)
        
        return {
            'symbol': 'SI',
            'name': 'COMEX Silver',
            'current_price': self.silver_current,
            'change': round(self.silver_current - self.silver_base_price, 2),
            'change_percent': round((self.silver_current - self.silver_base_price) / self.silver_base_price * 100, 2),
            'candles': candles,
            'gamma_levels': self.gamma_levels['silver'],
            'key_levels': {
                'max_call_gamma': max_call_gamma,
                'max_put_gamma': max_put_gamma,
                'zero_gamma': zero_gamma,
                'flip_level': zero_gamma['strike'] if zero_gamma else None
            },
            'updated_at': datetime.now().isoformat()
        }
    
    def generate_all_data(self) -> Dict:
        """Generate data for all markets"""
        return {
            'gold': self.generate_gold_data(),
            'silver': self.generate_silver_data(),
            'timestamp': datetime.now().isoformat()
        }


# API Server
from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

generator = MarketDataGenerator()

@app.route('/api/market-data', methods=['GET'])
def get_market_data():
    """Get all market data"""
    return jsonify(generator.generate_all_data())

@app.route('/api/gold', methods=['GET'])
def get_gold_data():
    """Get Gold market data"""
    return jsonify(generator.generate_gold_data())

@app.route('/api/silver', methods=['GET'])
def get_silver_data():
    """Get Silver market data"""
    return jsonify(generator.generate_silver_data())

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'healthy', 'timestamp': datetime.now().isoformat()})

if __name__ == '__main__':
    print("Starting SpotGamma Hiro Data API Server...")
    print("Gold Base Price: $", generator.gold_base_price)
    print("Silver Base Price: $", generator.silver_base_price)
    app.run(host='0.0.0.0', port=5000, debug=False, use_reloader=False)
