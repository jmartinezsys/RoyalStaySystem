const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const path = require('path');
const { auditRequest } = require('./middleware/audit');
dotenv.config();
const routes = require('./routes');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : false }));
app.use(morgan(process.env.LOG_LEVEL || 'dev'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(auditRequest);

app.get('/', (req, res) => {
  res.json({
    success: true,
    data: {
      nombre: 'RoyalStaySystem',
      descripcion: 'Sistema de gestion hotelera (PMS)',
      version: '1.0.0',
      estado: 'en linea',
      api: '/api',
    },
  });
});

const frontendDir = path.resolve(__dirname, '../frontend');
app.get('/app', (req, res) => res.redirect('/app/public/'));
app.use(
  '/app',
  express.static(frontendDir, { maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0 }),
);

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
