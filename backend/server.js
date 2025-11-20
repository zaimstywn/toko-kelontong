require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
const authRoutes = require('./routes/auth.routes');
const barangRoutes = require('./routes/barang.routes');
const transaksiRoutes = require('./routes/transaksi.routes');
const kasbonRoutes = require('./routes/kasbon.routes');
const pelangganRoutes = require('./routes/pelanggan.routes');
const laporanRoutes = require('./routes/laporan.routes');

app.use('/api/auth', authRoutes);
app.use('/api/barang', barangRoutes);
app.use('/api/transaksi', transaksiRoutes);
app.use('/api/kasbon', kasbonRoutes);
app.use('/api/pelanggan', pelangganRoutes);
app.use('/api/laporan', laporanRoutes);

app.get('/', (req, res) => {
    res.send('Backend toko kelontong berjalan.');
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server berjalan di port ${PORT}`);
});
