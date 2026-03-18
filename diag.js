// Diagnostic script — finds the exact require-time error
const fs = require('fs');
const path = require('path');
const lines = [];
function tryLoad(label, mod) {
  try {
    require(mod);
    lines.push(`OK: ${label}`);
  } catch (e) {
    lines.push(`FAIL: ${label}\n  Error: ${e.message}\n  Stack: ${e.stack}`);
  }
}

tryLoad('dotenv',          'dotenv');
tryLoad('express',         'express');
tryLoad('pg',              'pg');
tryLoad('bcryptjs',        'bcryptjs');
tryLoad('jsonwebtoken',    'jsonwebtoken');
tryLoad('joi',             'joi');
tryLoad('winston',         'winston');
tryLoad('helmet',          'helmet');
tryLoad('cors',            'cors');
tryLoad('express-rate-limit', 'express-rate-limit');
tryLoad('config/env',     './src/config/env');
tryLoad('utils/logger',   './src/utils/logger');
tryLoad('utils/errors',   './src/utils/errors');
tryLoad('utils/apiResponse', './src/utils/apiResponse');
tryLoad('utils/pagination',  './src/utils/pagination');
tryLoad('mw/requestLogger',  './src/middleware/requestLogger');
tryLoad('mw/auth',           './src/middleware/auth');
tryLoad('mw/authorize',      './src/middleware/authorize');
tryLoad('mw/validate',       './src/middleware/validate');
tryLoad('mw/rateLimiter',    './src/middleware/rateLimiter');
tryLoad('mw/errorHandler',   './src/middleware/errorHandler');
tryLoad('mod/auth.routes',       './src/modules/auth/auth.routes');
tryLoad('mod/users.routes',      './src/modules/users/users.routes');
tryLoad('mod/products.routes',   './src/modules/products/products.routes');
tryLoad('mod/categories.routes', './src/modules/categories/categories.routes');
tryLoad('mod/orders.routes',     './src/modules/orders/orders.routes');
tryLoad('mod/health.routes',     './src/modules/health/health.routes');
tryLoad('app',                   './src/app');

const out = lines.join('\n') + '\n';
fs.writeFileSync(path.join(__dirname, 'diag_result.txt'), out, 'utf8');
process.stdout.write(out);
