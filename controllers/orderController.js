import Order from "../models/order.js";
import Product from "../models/product.js";

const createOrder = async (req, res, next) => {
    try {
        const { products, shippingAddress } = req.body;

        if (!products || !Array.isArray(products) || products.length === 0) {
            const error = new Error("Products array is required and cannot be empty");
            error.status = 400;
            return next(error);
        }

        let totalAmount = 0;
        const orderProducts = [];

        for (const item of products) {
            const product = await Product.findById(item.productId);
            if (!product) {
                const error = new Error(`Product with ID ${item.productId} not found`);
                error.status = 404;
                return next(error);
            }

            if (product.stock < item.quantity) {
                const error = new Error(`Insufficient stock for product: ${product.name}`);
                error.status = 400;
                return next(error);
            }

            product.stock -= item.quantity;
            await product.save();

            const itemTotal = product.price * item.quantity;
            totalAmount += itemTotal;

            orderProducts.push({
                product: product._id,
                quantity: item.quantity,
                price: product.price,
            });
        }

        const order = await Order.create({
            user: req.user.id,
            products: orderProducts,
            totalAmount,
            shippingAddress,
        });

        const populatedOrder = await Order.findById(order._id)
            .populate("user", "name email")
            .populate("products.product", "name image");

        res.status(201).json({
            success: true,
            message: "Order placed successfully",
            data: populatedOrder,
        });
    } catch (err) {
        next(err);
    }
};

const getOrders = async (req, res, next) => {
    try {
        let query = {};
        if (req.user.role !== "admin") {
            query.user = req.user.id;
        }

        const orders = await Order.find(query)
            .populate("user", "name email")
            .populate("products.product", "name image price")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: orders.length,
            data: orders,
        });
    } catch (err) {
        next(err);
    }
};

const getOrderById = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate("user", "name email")
            .populate("products.product", "name image price");

        if (!order) {
            const error = new Error("Order not found");
            error.status = 404;
            return next(error);
        }

        if (req.user.role !== "admin" && order.user._id.toString() !== req.user.id) {
            const error = new Error("Not authorized to view this order");
            error.status = 403;
            return next(error);
        }

        res.status(200).json({
            success: true,
            data: order,
        });
    } catch (err) {
        next(err);
    }
};

const updateOrder = async (req, res, next) => {
    try {
        const { status } = req.body;
        const order = await Order.findById(req.params.id);

        if (!order) {
            const error = new Error("Order not found");
            error.status = 404;
            return next(error);
        }

        if (status) order.status = status;
        await order.save();

        const updatedOrder = await Order.findById(order._id)
            .populate("user", "name email")
            .populate("products.product", "name image");

        res.status(200).json({
            success: true,
            message: "Order updated successfully",
            data: updatedOrder,
        });
    } catch (err) {
        next(err);
    }
};

const deleteOrder = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            const error = new Error("Order not found");
            error.status = 404;
            return next(error);
        }

        await Order.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: "Order deleted successfully",
        });
    } catch (err) {
        next(err);
    }
};

export { createOrder, getOrders, getOrderById, updateOrder, deleteOrder };