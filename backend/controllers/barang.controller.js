const db = require('../config/db');

// Ambil semua barang
exports.getBarang = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM Barang WHERE is_active = 1");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Ambil barang berdasarkan ID
exports.getBarangById = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM Barang WHERE id_barang = ?", [req.params.id]);

        if (rows.length === 0) {
            return res.status(404).json({ message: "Barang tidak ditemukan" });
        }

        res.json(rows[0]);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Tambah barang
exports.createBarang = async (req, res) => {
    const { nama_barang, kategori, stok, harga_beli, harga_jual } = req.body;

    try {
        const [result] = await db.query(
            "INSERT INTO Barang (nama_barang, kategori, stok, harga_beli, harga_jual) VALUES (?, ?, ?, ?, ?)",
            [nama_barang, kategori, stok, harga_beli, harga_jual]
        );

        res.json({
            message: "Barang berhasil ditambahkan",
            id_barang: result.insertId
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Update barang
exports.updateBarang = async (req, res) => {
    const { nama_barang, kategori, stok, harga_beli, harga_jual, is_active } = req.body;

    try {
        const [result] = await db.query(
            `UPDATE Barang SET 
                nama_barang = ?, 
                kategori = ?, 
                stok = ?, 
                harga_beli = ?, 
                harga_jual = ?, 
                is_active = ?
            WHERE id_barang = ?`,
            [nama_barang, kategori, stok, harga_beli, harga_jual, is_active, req.params.id]
        );

        res.json({ message: "Barang berhasil diupdate" });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Hapus barang
exports.deleteBarang = async (req, res) => {
    try {
        await db.query("DELETE FROM Barang WHERE id_barang = ?", [req.params.id]);
        res.json({ message: "Barang berhasil dihapus" });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
