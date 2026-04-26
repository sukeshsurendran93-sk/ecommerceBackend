import { validationResult } from "express-validator";

const validateRequest = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const errorMessages = errors.array().map(err => err.msg).join(', ');
        const error = new Error(`Validation Error: ${errorMessages}`);
        error.status = 400;
        return next(error);
    }
    next();
};

export default validateRequest;
