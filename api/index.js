const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const morgan = require('morgan');

const config = require('./config');
const applicationInit = require('./routes/application');
const keyboards = require('./routes/keyboards');

const app = express();

// CORS設定
let origin = '*';
try {
  if (config.APP_BASE_URL) {
    origin = new URL(config.APP_BASE_URL).origin;
  }
} catch (err) {
  console.warn('Invalid APP_BASE_URL, using wildcard CORS');
}

app.use(bodyParser.json());
app.use(cors({ origin }));

// Boolean変換
const enableDevServer = config.ENABLE_DEV_SERVER === 'true';
const enableGithub = config.ENABLE_GITHUB === 'true';

if (enableDevServer) {
  applicationInit(app);
}

app.use(morgan('dev'));
app.get('/health', (req, res) => res.sendStatus(200));

app.use(keyboards);
if (enableGithub) {
  app.use('/github', require('./routes/github'));
}

module.exports = app;
