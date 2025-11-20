const db = require('../config/db');

// ==============================
// CREATE TRANSAKSI
// ==============================
exports.createTransaksi = async (req, res) => {
    const { id_user, items, metode_pembayaran = "cash" } = req.body;

    if (!items || items.length === 0) {
        return res.status(400).json({ message: "Items tidak boleh kosong" });
    }

    const conn = await db.getConnection();
    await conn.beginTransaction();

    try {
        let total_harga = 0;
        let total_modal = 0;

        // hitung total & cek stok
        for (const item of items) {
            const [barangData] = await conn.query(
                "SELECT * FROM Barang WHERE id_barang = ?",
                [item.id_barang]
            );

            if (barangData.length === 0) {
                throw new Error(`Barang id ${item.id_barang} tidak ditemukan`);
            }

            const barang = barangData[0];

            if (barang.stok < item.jumlah) {
                throw new Error(`Stok barang ${barang.nama_barang} tidak cukup`);
            }

            // hitung nilai
            total_harga += Number(barang.harga_jual) * item.jumlah;
            total_modal += Number(barang.harga_beli) * item.jumlah;
        }

        // simpan transaksi
        const [trx] = await conn.query(
            "INSERT INTO Transaksi (id_user, jenis, metode_pembayaran, total_harga, total_modal) VALUES (?, 'penjualan', ?, ?, ?)",
            [id_user, metode_pembayaran, total_harga, total_modal]
        );

        const id_transaksi = trx.insertId;

        // simpan detail transaksi + update stok barang
        for (const item of items) {
            const [barangData] = await conn.query(
                "SELECT * FROM Barang WHERE id_barang = ?",
                [item.id_barang]
            );

            const barang = barangData[0];
            const subtotal = Number(barang.harga_jual) * item.jumlah;

            // simpan detail
            await conn.query(
                `INSERT INTO DetailTransaksi 
                (id_transaksi, id_barang, jumlah, harga_satuan, subtotal)
                VALUES (?, ?, ?, ?, ?)`,
                [id_transaksi, barang.id_barang, item.jumlah, barang.harga_jual, subtotal]
            );

            // update stok
            const stokBaru = barang.stok - item.jumlah;

            await conn.query(
                "UPDATE Barang SET stok = ? WHERE id_barang = ?",
                [stokBaru, barang.id_barang]
            );
        }

        // Jika metode kasbon → buat catatan kasbon
        if (metode_pembayaran === "kasbon") {
            if (!req.body.id_pelanggan) {
                throw new Error("id_pelanggan wajib untuk kasbon");
            }

            await conn.query(
                "INSERT INTO Kasbon (id_pelanggan, jumlah, status) VALUES (?, ?, 'belum_lunas')",
                [req.body.id_pelanggan, total_harga]
            );
        }

        await conn.commit();

        res.json({
            message: "Transaksi berhasil disimpan",
            id_transaksi: id_transaksi,
            total_harga: total_harga
        });


    } catch (err) {
        await conn.rollback();
        res.status(400).json({ message: err.message });
    } finally {
        conn.release();
    }
};

// ==============================
// GET Semua transaksi
// ==============================
exports.getAllTransaksi = async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT * FROM Transaksi ORDER BY tanggal DESC"
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// ==============================
// GET Transaksi + detail
// ==============================
exports.getTransaksiById = async (req, res) => {
    try {
        const [trx] = await db.query(
            "SELECT * FROM Transaksi WHERE id_transaksi = ?",
            [req.params.id]
        );

        if (trx.length === 0) {
            return res.status(404).json({ message: "Transaksi tidak ditemukan" });
        }

        const [detail] = await db.query(
            `SELECT d.*, b.nama_barang 
             FROM DetailTransaksi d
             JOIN Barang b ON d.id_barang = b.id_barang
             WHERE d.id_transaksi = ?`,
            [req.params.id]
        );

        res.json({
            transaksi: trx[0],
            detail: detail
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
