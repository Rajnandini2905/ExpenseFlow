require('dotenv').config();
const app = require('./app');

const PORT = Number(process.env.PORT) || 5000;

// Note: Database connection module (config/db.js) will be wired in Phase 5
// using process.env.MONGO_URI once you configure MongoDB Atlas.
app.listen(PORT, () => {
  console.log(`ExpenseFlow API server running on http://localhost:${PORT}`);
});
