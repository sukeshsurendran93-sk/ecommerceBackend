import Product from "../models/product.js";

const createProduct = async (req, res, next) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json({
            success: true,
            message: "Product created successfully",
            data: product,
        });
    } catch (err) {
        next(err);
    }
};

const getProducts = async (req, res, next) => {
    try {
        const { search, category, minPrice, maxPrice, sort, page, limit } = req.query;

        let query = {};

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
            ];
        }

        if (category) {
            query.category = { $regex: category, $options: "i" };
        }

        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        let sortOption = {};
        if (sort) {
            const sortFields = sort.split(",");
            sortFields.forEach((field) => {
                if (field.startsWith("-")) {
                    sortOption[field.substring(1)] = -1;
                } else {
                    sortOption[field] = 1;
                }
            });
        } else {
            sortOption = { createdAt: -1 };
        }

        const pageNum = Number(page) || 1;
        const limitNum = Number(limit) || 10;
        const skip = (pageNum - 1) * limitNum;

        const products = await Product.find(query)
            .sort(sortOption)
            .skip(skip)
            .limit(limitNum);

        const total = await Product.countDocuments(query);

        res.status(200).json({
            success: true,
            count: products.length,
            total,
            totalPages: Math.ceil(total / limitNum),
            currentPage: pageNum,
            data: products,
        });
    } catch (err) {
        next(err);
    }
};

const getProductById = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            const error = new Error("Product not found");
            error.status = 404;
            return next(error);
        }
        res.status(200).json({
            success: true,
            data: product,
        });
    } catch (err) {
        next(err);
    }
};

const updateProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!product) {
            const error = new Error("Product not found");
            error.status = 404;
            return next(error);
        }
        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            data: product,
        });
    } catch (err) {
        next(err);
    }
};

const deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) {
            const error = new Error("Product not found");
            error.status = 404;
            return next(error);
        }
        res.status(200).json({
            success: true,
            message: "Product deleted successfully",
        });
    } catch (err) {
        next(err);
    }
};

export { createProduct, getProducts, getProductById, updateProduct, deleteProduct };