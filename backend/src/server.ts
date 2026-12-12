import 'dotenv/config';
import './cardano.js';
import app from './app.js';

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 TrustFund Backend Server running on http://localhost:${PORT}`);
});