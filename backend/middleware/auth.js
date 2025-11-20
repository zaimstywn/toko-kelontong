const jwt = require('jsonwebtoken');

exports.verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];

    if (!token)
        return res.status(401).json({ message: "Token tidak ditemukan" });

    const bearer = token.split(' ');
    const bearerToken = bearer[1];

    jwt.verify(bearerToken, process.env.JWT_SECRET, (err, decoded) => {
        if (err)
            return res.status(401).json({ message: "Token tidak valid" });

        req.user = decoded; // id_user, username, role
        next();
    });
};

exports.verifyRole = (roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: "Akses ditolak" });
        }
        next();
    };
};
