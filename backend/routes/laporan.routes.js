const express = require('express');
const router = express.Router();
const laporanController = require('../controllers/laporan.controller');
const { verifyToken, verifyRole } = require('../middleware/auth');

// Laporan harian → hanya owner
router.get('/harian',
    verifyToken,
    verifyRole(['owner']),
    laporanController.getLaporanHarian
);

// Laporan berdasarkan range tanggal → hanya owner
router.post('/range',
    verifyToken,
    verifyRole(['owner']),
    laporanController.getLaporanRange
);

// Rekap kasbon total → hanya owner
router.get('/kasbon',
    verifyToken,
    verifyRole(['owner']),
    laporanController.getRekapKasbon
);

module.exports = router;
