const express = require('express');
const router = express.Router();
const barangController = require('../controllers/barang.controller');
const { verifyToken, verifyRole } = require('../middleware/auth');

// GET barang → owner & kasir bisa
router.get('/',
    verifyToken,
    verifyRole(['owner','kasir']),
    barangController.getBarang
);

// GET detail barang
router.get('/:id',
    verifyToken,
    verifyRole(['owner','kasir']),
    barangController.getBarangById
);

// CREATE barang → hanya owner
router.post('/',
    verifyToken,
    verifyRole(['owner']),
    barangController.createBarang
);

// UPDATE barang → hanya owner
router.put('/:id',
    verifyToken,
    verifyRole(['owner']),
    barangController.updateBarang
);

// DELETE barang → hanya owner
router.delete('/:id',
    verifyToken,
    verifyRole(['owner']),
    barangController.deleteBarang
);

module.exports = router;
