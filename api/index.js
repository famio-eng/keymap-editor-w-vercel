const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const morgan = require('morgan');

const config = require('./config');
const applicationInit = require('./routes/application');
const keyboards = require('./routes/keyboards');

const app = express();

// CORS設定：GitHub PagesとVercelのオリジンを許可
const allowedOrigins = [
  'https://famio-eng.github.io', // GitHub PagesのURL
  'https://keymap-editor-ashen.vercel.app' // VercelのURL
];

app.use(bodyParser.json());
app.use(cors({
  origin: function (origin, callback) {
    // originが未設定（ローカルやヘルスチェック）または許可リストに含まれる場合のみ許可
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }
}));

// Boolean変換
const enableDevServer = String(config.ENABLE_DEV_SERVER).toLowerCase() === 'true';
const enableGithub = String(config.ENABLE_GITHUB).toLowerCase() === 'true';

if (enableDevServer) {
  applicationInit(app);
}

app.use(morgan('dev'));

// ヘルスチェック
app.get('/health', (req, res) => res.send('OK'));

app.use(keyboards);

// GitHub連携はENABLE_GITHUBがtrueの場合のみ
if (enableGithub) {
  app.use('/github', require('./routes/github'));
}

module.exports = app;
