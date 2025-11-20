const express = require('express');
const router = express.Router();
const kasbonController = require('../controllers/kasbon.controller');
const { verifyToken, verifyRole } = require('../middleware/auth');

// Semua kasbon → hanya OWNER yang boleh
router.get('/',
    verifyToken,
    verifyRole(['owner']),
    kasbonController.getAllKasbon
);

// Kasbon belum lunas → hanya OWNER
router.get('/belum-lunas',
    verifyToken,
    verifyRole(['owner']),
    kasbonController.getKasbonBelumLunas
);

// Detail kasbon per pelanggan → hanya OWNER
router.get('/pelanggan/:id',
    verifyToken,
    verifyRole(['owner']),
    kasbonController.getKasbonByPelanggan
);

// Bayar kasbon → hanya OWNER
router.post('/bayar',
    verifyToken,
    verifyRole(['owner']),
    kasbonController.bayarKasbon
);

module.exports = router;
