// Static crop recommendation data (can be replaced with ML model)
const cropData = {
  wheat:     { seasons: ['rabi'], soil: ['loamy', 'clay'], rainfall: 'low',    temp: '15-25°C' },
  rice:      { seasons: ['kharif'], soil: ['clay', 'loamy'], rainfall: 'high', temp: '20-35°C' },
  sugarcane: { seasons: ['annual'], soil: ['loamy', 'sandy'], rainfall: 'medium', temp: '25-35°C' },
  cotton:    { seasons: ['kharif'], soil: ['black', 'loamy'], rainfall: 'medium', temp: '25-35°C' },
  maize:     { seasons: ['kharif', 'rabi'], soil: ['loamy', 'sandy'], rainfall: 'medium', temp: '18-27°C' },
  soybean:   { seasons: ['kharif'], soil: ['loamy', 'clay'], rainfall: 'medium', temp: '20-30°C' },
  mustard:   { seasons: ['rabi'], soil: ['loamy', 'sandy'], rainfall: 'low', temp: '10-25°C' },
  potato:    { seasons: ['rabi'], soil: ['loamy', 'sandy'], rainfall: 'medium', temp: '15-20°C' },
  onion:     { seasons: ['rabi', 'kharif'], soil: ['loamy', 'clay'], rainfall: 'medium', temp: '13-24°C' },
  tomato:    { seasons: ['kharif', 'rabi'], soil: ['loamy', 'sandy'], rainfall: 'medium', temp: '20-27°C' },
};

// Simulated live market prices (in production, fetch from Agmarknet API)
const marketPrices = [
  { crop: 'Wheat', price: 2250, unit: 'quintal', market: 'Delhi', change: +30 },
  { crop: 'Rice', price: 3100, unit: 'quintal', market: 'Lucknow', change: -15 },
  { crop: 'Cotton', price: 6800, unit: 'quintal', market: 'Ahmedabad', change: +120 },
  { crop: 'Soybean', price: 4500, unit: 'quintal', market: 'Indore', change: +80 },
  { crop: 'Maize', price: 1950, unit: 'quintal', market: 'Pune', change: -20 },
  { crop: 'Sugarcane', price: 315, unit: 'quintal', market: 'Kolhapur', change: +5 },
  { crop: 'Mustard', price: 5500, unit: 'quintal', market: 'Jaipur', change: +200 },
  { crop: 'Potato', price: 1200, unit: 'quintal', market: 'Agra', change: -100 },
  { crop: 'Onion', price: 2800, unit: 'quintal', market: 'Nashik', change: +350 },
  { crop: 'Tomato', price: 3500, unit: 'quintal', market: 'Bengaluru', change: +500 },
];

// GET /api/crops/prices
export const getCropPrices = async (req, res) => {
  try {
    // Add slight randomness to simulate live prices
    const prices = marketPrices.map(p => ({
      ...p,
      price: p.price + Math.floor(Math.random() * 50 - 25),
      lastUpdated: new Date().toISOString(),
    }));
    res.json({ prices, updatedAt: new Date().toISOString() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/crops/recommend
export const recommendCrops = async (req, res) => {
  try {
    const { season, soilType, rainfall, state } = req.body;

    if (!season || !soilType) {
      return res.status(400).json({ error: 'Season and soil type are required' });
    }

    const recommendations = [];

    Object.entries(cropData).forEach(([crop, data]) => {
      let score = 0;
      if (data.seasons.includes(season.toLowerCase())) score += 3;
      if (data.soil.includes(soilType.toLowerCase())) score += 2;
      if (rainfall && data.rainfall === rainfall.toLowerCase()) score += 1;

      if (score >= 3) {
        recommendations.push({
          crop: crop.charAt(0).toUpperCase() + crop.slice(1),
          score,
          matchLevel: score >= 5 ? 'Excellent' : score >= 4 ? 'Good' : 'Fair',
          details: data,
        });
      }
    });

    recommendations.sort((a, b) => b.score - a.score);

    res.json({
      recommendations: recommendations.slice(0, 5),
      inputSummary: { season, soilType, rainfall, state }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
