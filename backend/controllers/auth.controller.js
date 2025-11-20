const db = require('../config/db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

exports.login = async (req, res) => {
    const { username, password } = req.body;

    try {
        const [rows] = await db.query(
            "SELECT * FROM User WHERE username = ? OR email = ?",
            [username, username]
        );

        if (rows.length === 0) {
            return res.status(401).json({ message: 'Username salah' });
        }

        const user = rows[0];

        // ⚠ Untuk sementara: cek plain password
        const passwordBenar = password === user.password_hash;

        // Kalau nanti password sudah di-hash:
        // const passwordBenar = await bcrypt.compare(password, user.password_hash);

        if (!passwordBenar) {
            return res.status(401).json({ message: 'Password salah' });
        }

        // JWT lengkap → simpan id_user, username, role
        const token = jwt.sign(
            {
                id_user: user.id_user,
                username: user.username,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({
            message: 'Login Berhasil',
            token,
            user: {
                id_user: user.id_user,
                username: user.username,
                nama: user.nama,
                role: user.role
            }
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
