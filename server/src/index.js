const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:3000';

app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => {
	return res.json({ status: 'ok' });
});

app.use('/api/transcribe', require('./routes/transcribe'));

app.use((err, req, res, next) => {
	console.error(err);
	res.status(err.status || 500).json({ error: { message: err.message || 'Server error' } });
});

app.listen(PORT, () => {
	console.log(`Server running on port ${PORT}`);
});
