const db = require('../config/db');

// LAPORAN HARIAN
exports.getLaporanHarian = async (req, res) => {
    try {
        const today = new Date().toISOString().slice(0, 10); // yyyy-mm-dd

        // Total penjualan harian
        const [penjualan] = await db.query(`
            SELECT 
                SUM(total_harga) AS total_penjualan,
                SUM(total_modal) AS total_modal,
                (SUM(total_harga) - SUM(total_modal)) AS laba
            FROM Transaksi
            WHERE DATE(tanggal) = ?
        `, [today]);

        // Total kasbon belum lunas
        const [kasbon] = await db.query(`
            SELECT SUM(jumlah) AS total_kasbon
            FROM Kasbon
            WHERE status = 'belum_lunas'
        `);

        res.json({
            tanggal: today,
            total_penjualan: penjualan[0].total_penjualan || 0,
            total_modal: penjualan[0].total_modal || 0,
            laba: penjualan[0].laba || 0,
            total_kasbon_belum_lunas: kasbon[0].total_kasbon || 0
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// LAPORAN RANGE TANGGAL
exports.getLaporanRange = async (req, res) => {
    const { tanggal_mulai, tanggal_akhir } = req.body;

    if (!tanggal_mulai || !tanggal_akhir) {
        return res.status(400).json({ message: "tanggal_mulai dan tanggal_akhir wajib diisi" });
    }

    try {
        const [rows] = await db.query(`
            SELECT 
                SUM(total_harga) AS total_penjualan,
                SUM(total_modal) AS total_modal,
                (SUM(total_harga) - SUM(total_modal)) AS laba
            FROM Transaksi
            WHERE DATE(tanggal) BETWEEN ? AND ?
        `, [tanggal_mulai, tanggal_akhir]);

        res.json({
            tanggal_mulai,
            tanggal_akhir,
            total_penjualan: rows[0].total_penjualan || 0,
            total_modal: rows[0].total_modal || 0,
            laba: rows[0].laba || 0
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// REKAP KASBON (total hutang & pelunasan)
exports.getRekapKasbon = async (req, res) => {
    try {
        const [belumLunas] = await db.query(`
            SELECT SUM(jumlah) AS total_belum_lunas
            FROM Kasbon
            WHERE status = 'belum_lunas'
        `);

        const [lunas] = await db.query(`
            SELECT SUM(jumlah) AS total_lunas
            FROM Kasbon
            WHERE status = 'lunas'
        `);

        const [pembayaran] = await db.query(`
            SELECT SUM(jumlah_bayar) AS total_dibayar
            FROM PembayaranKasbon
        `);

        res.json({
            total_kasbon_belum_lunas: belumLunas[0].total_belum_lunas || 0,
            total_kasbon_lunas: lunas[0].total_lunas || 0,
            total_pembayaran_masuk: pembayaran[0].total_dibayar || 0
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
