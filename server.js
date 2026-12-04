require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const path = require('node:path');
const swaggerUi = require('swagger-ui-express');
const connectDatabase = require('./config/database');
const apiRoutes = require('./routes/apiRoutes');
const viewRoutes = require('./routes/viewRoutes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const openapiSpec = require('./docs/openapi.json');
const genreLabel = require('./utils/genreLabel');

const app = express();
const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || '127.0.0.1';

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.locals.genreLabel = genreLabel;
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.get('/api-docs/openapi.json', (req, res) => res.status(200).json(openapiSpec));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapiSpec));
app.use('/api', apiRoutes);
if (process.env.NODE_ENV === 'development' && process.env.ENABLE_TEST_ENDPOINTS === 'true') {
  app.use('/api/__test', require('./routes/testErrorRoutes'));
}
app.use('/', viewRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.get('/health/db', (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;

  res.status(isConnected ? 200 : 503).json({
    status: isConnected ? 'connected' : 'disconnected'
  });
});

app.use(notFound);
app.use(errorHandler);

async function startServer() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be set to a value of at least 32 characters.');
  }

  await connectDatabase();

  app.listen(port, host, () => {
    console.log(`Movie Catalog server listening on port ${port}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Server startup failed:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
