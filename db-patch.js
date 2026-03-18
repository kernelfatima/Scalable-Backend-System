const db = require('./src/config/database');
(async () => {
  try {
    await db.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url VARCHAR(2000);');
    console.log('Database patched successfully');
  } catch (err) {
    console.error('Patch failed:', err);
  } finally {
    process.exit(0);
  }
})();
