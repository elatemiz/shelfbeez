const jwt = require("jsonwebtoken");

function optionalAuth(req, res, next) {

    const authHeader = req.headers.authorization;

    const [scheme, token] = authHeader
        ? authHeader.split(" ")
        : [];

    if (scheme !== "Bearer" || !token) {
        req.user = null;
        return next();
    }

    try {

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

    } catch (error) {

        req.user = null;

    }

    next();
}

module.exports = optionalAuth;