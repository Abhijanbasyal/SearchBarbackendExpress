const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api', require('./routes/search'));

// Prepopulate some items (run once manually or in a script)
const Item = require('./models/Item');
app.get('/seed', async (req, res) => {
  await Item.insertMany([
    { title: 'Inception', description: 'Dream heist' },
    { title: 'The Matrix', description: 'Virtual reality' },
    { title: 'Interstellar', description: 'Space travel' },
    { title: 'Batman Begins', description: 'Superhero origin' },
    // Add more as needed
  ]);
  res.send('Seeded');
});

const PORT = 3001;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));