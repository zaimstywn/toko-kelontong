const express = require('express');
const router = express.Router();
const pelangganController = require('../controllers/pelanggan.controller');

router.get('/', pelangganController.getAllPelanggan);
router.post('/', pelangganController.createPelanggan);
router.put('/:id', pelangganController.updatePelanggan);
router.delete('/:id', pelangganController.deletePelanggan);

module.exports = router;
