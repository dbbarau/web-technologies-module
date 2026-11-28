import express from 'express';
import bookstoreRouter from './routes/bookstore.js';

const app = express();
const PORT = process.env.PORT || 3005;


app.use('/api', function checkJsonHeaders(req, res, next) {
  if (!req.accepts('json')) {
    return res.status(406).json({ error: 'Only application/json responses are supported' });
  }
  if ((req.method === 'POST' || req.method === 'PUT') && !req.is('application/json')) {
    return res.status(415).json({ error: 'Content-Type must be application/json' });
  }
  next();
});

app.use(express.json());

app.use('/api', bookstoreRouter);

// app.use(express.static('public'));

app.use('/api', function routeNotFound(req, res) {
  res.status(404).json({ error: 'Route not found' });
});

app.use(function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON' });
  }
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

app.listen(PORT, (error) => {
  if (error) {
    console.error(`Cannot start server on port ${PORT}: ${error.message}`);
    process.exit(1);
  }
  console.log(`Server running at http://localhost:${PORT}`);
});
