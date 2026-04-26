import { body } from "express-validator";

export const registerValidation = [
    body("name")
        .trim()
        .notEmpty()
        .withMessage("Name is required")
        .isLength({ min: 2 })
        .withMessage("Name must be at least 2 characters"),
    body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .isEmail()
        .withMessage("Please provide a valid email")
        .normalizeEmail(),
    body("password")
        .notEmpty()
        .withMessage("Password is required")
        .isLength({ min: 6 })
        .withMessage("Password must be at least 6 characters"),
    body("phoneNumber")
        .trim()
        .notEmpty()
        .withMessage("Phone number is required"),
];

export const loginValidation = [
    body("email")
        .trim()
        .notEmpty()
        .withMessage("Email is required")
        .isEmail()
        .withMessage("Please provide a valid email"),
    body("password")
        .notEmpty()
        .withMessage("Password is required"),
];

export const profileUpdateValidation = [
    body("name")
        .optional()
        .trim()
        .isLength({ min: 2 })
        .withMessage("Name must be at least 2 characters"),
    body("email")
        .optional()
        .trim()
        .isEmail()
        .withMessage("Please provide a valid email")
        .normalizeEmail(),
    body("phoneNumber")
        .optional()
        .trim()
        .notEmpty()
        .withMessage("Phone number cannot be empty"),
];

export const productValidation = [
    body("name").trim().notEmpty().withMessage("Product name is required"),
    body("price")
        .notEmpty()
        .withMessage("Price is required")
        .isFloat({ min: 0 })
        .withMessage("Price must be a positive number"),
    body("description")
        .trim()
        .notEmpty()
        .withMessage("Description is required"),
    body("image")
        .trim()
        .notEmpty()
        .withMessage("Image URL is required")
        .isURL()
        .withMessage("Image must be a valid URL"),
    body("stock")
        .notEmpty()
        .withMessage("Stock is required")
        .isInt({ min: 0 })
        .withMessage("Stock must be a non-negative integer"),
    body("category")
        .trim()
        .notEmpty()
        .withMessage("Category is required"),
];

export const orderValidation = [
    body("products")
        .isArray({ min: 1 })
        .withMessage("Products must be a non-empty array"),
    body("products.*.productId")
        .notEmpty()
        .withMessage("Product ID is required for each item"),
    body("products.*.quantity")
        .notEmpty()
        .withMessage("Quantity is required")
        .isInt({ min: 1 })
        .withMessage("Quantity must be at least 1"),
    body("shippingAddress")
        .isObject()
        .withMessage("Shipping address is required"),
    body("shippingAddress.street")
        .notEmpty()
        .withMessage("Street is required"),
    body("shippingAddress.city")
        .notEmpty()
        .withMessage("City is required"),
    body("shippingAddress.state")
        .notEmpty()
        .withMessage("State is required"),
    body("shippingAddress.zipCode")
        .notEmpty()
        .withMessage("Zip code is required"),
    body("shippingAddress.country")
        .notEmpty()
        .withMessage("Country is required"),
];
