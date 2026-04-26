import jwt from "jsonwebtoken";

const verifyToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            const error = new Error("Access denied. No token provided or invalid format");
            error.status = 401;
            return next(error);
        }

        const token = authHeader.split(" ")[1];
        if (!token) {
            const error = new Error("Access denied. Token missing");
            error.status = 401;
            return next(error);
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        const error = new Error("Invalid or expired token");
        error.status = 401;
        next(error);
    }
};

const isAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        const error = new Error("Access forbidden. Admin privileges required");
        error.status = 403;
        return next(error);
    }
    next();
};

const isUser = (req, res, next) => {
    if (!req.user || (req.user.role !== "user" && req.user.role !== "admin")) {
        const error = new Error("Access forbidden. User privileges required");
        error.status = 403;
        return next(error);
    }
    next();
};

export { verifyToken, isAdmin, isUser };