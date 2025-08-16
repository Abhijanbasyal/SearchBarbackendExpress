// const express = require('express');
// const router = express.Router();
// const SearchHistory = require('../models/SearchHistory');
// const Item = require('../models/Item');
// const jwt = require('jsonwebtoken');
// const axios = require('axios');

// // Middleware to verify JWT
// const authenticate = (req, res, next) => {
//   const token = req.headers.authorization?.split(' ')[1];
//   if (!token) return res.status(401).json({ error: 'Unauthorized' });
//   try {
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     req.userId = decoded.userId;
//     next();
//   } catch (err) {
//     res.status(401).json({ error: 'Invalid token' });
//   }
// };

// // Search endpoint
// router.get('/search', authenticate, async (req, res) => {
//   const { query } = req.query;
//   if (!query) return res.status(400).json({ error: 'Query required' });

//   try {
//     // Save search history
//     const history = new SearchHistory({ userId: req.userId, query });
//     await history.save();

//     // Find candidate items matching query (simple regex search)
//     const candidates = await Item.find({ title: { $regex: query, $options: 'i' } });

//     // Get past searches
//     const pastHistories = await SearchHistory.find({ userId: req.userId }).sort({ timestamp: -1 }).limit(10);
//     const pastQueries = pastHistories.map(h => h.query);

//     // Call Python AI for recommendations/ranking
//     const pythonResponse = await axios.post(`${process.env.PYTHON_AI_URL}/recommend`, {
//       past_queries: pastQueries,
//       candidates: candidates.map(c => ({ id: c._id.toString(), title: c.title })),
//     });

//     const recommended = pythonResponse.data.recommended;

//     res.json({ results: recommended });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// module.exports = router;


const express = require('express');
const router = express.Router();
const SearchHistory = require('../models/SearchHistory');
const Item = require('../models/Item');
const jwt = require('jsonwebtoken');
const axios = require('axios');

// Middleware to verify JWT
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Search endpoint
router.get('/search', authenticate, async (req, res) => {
  const { query } = req.query;
  if (!query) return res.status(400).json({ error: 'Query required' });

  try {
    // Save search history
    const history = new SearchHistory({ userId: req.userId, query });
    await history.save();

    // Find candidate items matching query (simple regex search)
    const candidates = await Item.find({ title: { $regex: query, $options: 'i' } });

    // Get past searches
    const pastHistories = await SearchHistory.find({ userId: req.userId }).sort({ timestamp: -1 }).limit(10);
    const pastQueries = pastHistories.map(h => h.query);

    // Call Python AI for recommendations/ranking
    const pythonResponse = await axios.post(`${process.env.PYTHON_AI_URL}/recommend`, {
      past_queries: pastQueries,
      candidates: candidates.map(c => ({ id: c._id.toString(), title: c.title })),
    });

    const recommended = pythonResponse.data.recommended;

    res.json({ results: recommended });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Suggestions endpoint
router.get('/suggestions', authenticate, async (req, res) => {
  const { query } = req.query;
  try {
    const suggestions = await SearchHistory.find({
      userId: req.userId,
      query: { $regex: query, $options: 'i' },
    })
      .sort({ timestamp: -1 })
      .limit(5)
      .distinct('query');
    res.json({ suggestions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;