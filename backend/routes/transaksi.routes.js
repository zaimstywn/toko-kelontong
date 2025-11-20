const express = require('express');
const router = express.Router();
const transaksiController = require('../controllers/transaksi.controller');
const { verifyToken, verifyRole } = require('../middleware/auth');

// GET semua transaksi → hanya OWNER
router.get('/',
    verifyToken,
    verifyRole(['owner']),
    transaksiController.getAllTransaksi
);

// GET detail transaksi → owner & kasir bisa
router.get('/:id',
    verifyToken,
    verifyRole(['owner', 'kasir']),
    transaksiController.getTransaksiById
);

// CREATE transaksi → kasir dan owner bisa
router.post('/',
    verifyToken,
    verifyRole(['kasir','owner']),
    transaksiController.createTransaksi
);

module.exports = router;
