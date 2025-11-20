const db = require('../config/db');

// Ambil semua kasbon
exports.getAllKasbon = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT k.*, p.nama AS nama_pelanggan, p.no_hp
            FROM Kasbon k
            JOIN Pelanggan p ON k.id_pelanggan = p.id_pelanggan
            ORDER BY k.tanggal DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Kasbon yang belum lunas
exports.getKasbonBelumLunas = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT k.*, p.nama AS nama_pelanggan, p.no_hp
            FROM Kasbon k
            JOIN Pelanggan p ON k.id_pelanggan = p.id_pelanggan
            WHERE k.status = 'belum_lunas'
            ORDER BY k.tanggal DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Pembayaran kasbon
exports.bayarKasbon = async (req, res) => {
    const { id_kasbon, jumlah_bayar } = req.body;

    try {
        const [rows] = await db.query(
            "SELECT * FROM Kasbon WHERE id_kasbon = ?",
            [id_kasbon]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: "Kasbon tidak ditemukan" });
        }

        const kasbon = rows[0];

        // Catat pembayaran
        await db.query(
            "INSERT INTO PembayaranKasbon (id_kasbon, jumlah_bayar) VALUES (?, ?)",
            [id_kasbon, jumlah_bayar]
        );

        const sisa = kasbon.jumlah - jumlah_bayar;
        const statusBaru = sisa <= 0 ? "lunas" : "belum_lunas";

        await db.query(
            "UPDATE Kasbon SET jumlah = ?, status = ? WHERE id_kasbon = ?",
            [sisa < 0 ? 0 : sisa, statusBaru, id_kasbon]
        );

        res.json({
            message: "Pembayaran kasbon berhasil dicatat",
            sisa: sisa < 0 ? 0 : sisa,
            status: statusBaru
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// DETAIL KASBON PER PELANGGAN
exports.getKasbonByPelanggan = async (req, res) => {
    const id_pelanggan = req.params.id;

    try {
        // Ambil info pelanggan
        const [pelanggan] = await db.query(
            "SELECT * FROM Pelanggan WHERE id_pelanggan = ?",
            [id_pelanggan]
        );

        if (pelanggan.length === 0) {
            return res.status(404).json({ message: "Pelanggan tidak ditemukan" });
        }

        // Ambil total hutang (kasbon)
        const [kasbon] = await db.query(`
            SELECT 
                SUM(jumlah) AS total_hutang,
                CASE 
                    WHEN SUM(jumlah) = 0 THEN 'lunas'
                    ELSE 'belum_lunas'
                END AS status
            FROM Kasbon
            WHERE id_pelanggan = ?
        `, [id_pelanggan]);

        // Total pembayaran yang sudah dilakukan
        const [pembayaran] = await db.query(`
            SELECT SUM(jumlah_bayar) AS total_dibayar
            FROM PembayaranKasbon
            WHERE id_kasbon IN (
                SELECT id_kasbon FROM Kasbon WHERE id_pelanggan = ?
            )
        `, [id_pelanggan]);

        // Ambil riwayat pembayaran
        const [riwayat] = await db.query(`
            SELECT pk.*, k.id_pelanggan
            FROM PembayaranKasbon pk
            JOIN Kasbon k ON pk.id_kasbon = k.id_kasbon
            WHERE k.id_pelanggan = ?
            ORDER BY pk.tanggal DESC
        `, [id_pelanggan]);

        const total_hutang = kasbon[0].total_hutang || 0;
        const total_dibayar = pembayaran[0].total_dibayar || 0;
        const sisa = total_hutang - total_dibayar;

        res.json({
            pelanggan: pelanggan[0].nama,
            no_hp: pelanggan[0].no_hp,
            total_hutang,
            total_dibayar,
            sisa,
            status: sisa <= 0 ? "lunas" : "belum_lunas",
            riwayat_pembayaran: riwayat
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
