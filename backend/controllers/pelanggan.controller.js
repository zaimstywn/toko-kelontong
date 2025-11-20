const db = require('../config/db');

exports.getAllPelanggan = async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM Pelanggan ORDER BY id_pelanggan DESC");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.createPelanggan = async (req, res) => {
    const { nama, no_hp } = req.body;

    try {
        const [result] = await db.query(
            "INSERT INTO Pelanggan (nama, no_hp) VALUES (?, ?)",
            [nama, no_hp]
        );

        res.json({
            message: "Pelanggan berhasil ditambahkan",
            id_pelanggan: result.insertId
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.updatePelanggan = async (req, res) => {
    const { nama, no_hp } = req.body;

    try {
        await db.query(
            "UPDATE Pelanggan SET nama=?, no_hp=? WHERE id_pelanggan=?",
            [nama, no_hp, req.params.id]
        );

        res.json({ message: "Data pelanggan berhasil diupdate" });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.deletePelanggan = async (req, res) => {
    try {
        await db.query("DELETE FROM Pelanggan WHERE id_pelanggan=?", [req.params.id]);
        res.json({ message: "Pelanggan berhasil dihapus" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
