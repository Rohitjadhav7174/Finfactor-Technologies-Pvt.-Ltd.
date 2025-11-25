const express = require('express');
const cors = require('cors');
const axios = require('axios');
const NodeCache = require('node-cache');

const app = express();

const cache = new NodeCache({ 
  stdTTL: 3600, 
  maxKeys: 1000,
  checkperiod: 600
});

const API_BASE = 'https://www.themealdb.com/api/json/v1/1';

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

const getCacheKey = (prefix, params) => {
  return `${prefix}:${JSON.stringify(params)}`;
};

const errorHandler = (error, req, res, next) => {
  console.error('Error:', error.message);
  res.status(500).json({ 
    error: 'Internal server error',
    message: error.message 
  });
};


app.get('/api/meals/search', async (req, res, next) => {
  try {
    const { query } = req.query;
    
    if (!query || query.trim() === '') {
      return res.status(400).json({ error: 'Query parameter is required' });
    }

    const cacheKey = getCacheKey('search', { query });
    
    if (cache.has(cacheKey)) {
      console.log('Cache hit for:', cacheKey);
      return res.json(cache.get(cacheKey));
    }

    console.log('Fetching from API for query:', query);
    const response = await axios.get(`${API_BASE}/search.php?s=${encodeURIComponent(query)}`);
    const data = response.data;
    
    cache.set(cacheKey, data);
    console.log('Cached response for:', cacheKey);
    
    res.json(data);
  } catch (error) {
    next(error);
  }
});

app.get('/api/meals/category/:category', async (req, res, next) => {
  try {
    const { category } = req.params;
    
    if (!category) {
      return res.status(400).json({ error: 'Category parameter is required' });
    }

    const cacheKey = getCacheKey('category', { category });
    
    if (cache.has(cacheKey)) {
      return res.json(cache.get(cacheKey));
    }

    const response = await axios.get(`${API_BASE}/filter.php?c=${encodeURIComponent(category)}`);
    const data = response.data;
    cache.set(cacheKey, data);
    
    res.json(data);
  } catch (error) {
    next(error);
  }
});

app.get('/api/meals/random', async (req, res, next) => {
  try {
    const cacheKey = 'random:meal';
    
    if (cache.has(cacheKey)) {
      return res.json(cache.get(cacheKey));
    }

    const response = await axios.get(`${API_BASE}/random.php`);
    const data = response.data;
    cache.set(cacheKey, data, 300); 
    
    res.json(data);
  } catch (error) {
    next(error);
  }
});

app.get('/api/meals/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json({ error: 'Meal ID is required' });
    }

    const cacheKey = getCacheKey('meal', { id });
    
    if (cache.has(cacheKey)) {
      return res.json(cache.get(cacheKey));
    }

    const response = await axios.get(`${API_BASE}/lookup.php?i=${id}`);
    const data = response.data;
    cache.set(cacheKey, data);
    
    res.json(data);
  } catch (error) {
    next(error);
  }
});

app.get('/api/meals/categories/list', async (req, res, next) => {
  try {
    const cacheKey = 'categories:list';
    
    if (cache.has(cacheKey)) {
      return res.json(cache.get(cacheKey));
    }

    const response = await axios.get(`${API_BASE}/categories.php`);
    const data = response.data;
    cache.set(cacheKey, data);
    
    res.json(data);
  } catch (error) {
    next(error);
  }
});

app.get('/api/cache/stats', (req, res) => {
  res.json({
    keys: cache.keys().length,
    stats: cache.getStats()
  });
});

app.delete('/api/cache/clear', (req, res) => {
  cache.flushAll();
  res.json({ message: 'Cache cleared successfully' });
});

app.use((req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    path: req.path,
    method: req.method
  });
});


app.get('/health', (req, res) => {
  console.log('Health check called');
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    cache: {
      keys: cache.keys().length,
      stats: cache.getStats()
    }
  });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5001;

const server = app.listen(PORT, () => {
  console.log(`http://localhost:${PORT}/health`);
});

