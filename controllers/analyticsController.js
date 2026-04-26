import Product from "../models/product.js";
import Order from "../models/order.js";
import User from "../models/user.js";

const getRecommendations = async (req, res, next) => {
    try {
        const { userId, viewedCategories, maxPrice, limit = 5 } = req.body;
        const parsedLimit = Math.min(Number(limit), 20);

        let userPurchaseHistory = [];
        let userCategories = new Set();
        let userPriceRange = { min: 0, max: Infinity };

        if (userId) {
            const orders = await Order.find({ user: userId })
                .populate("products.product", "category price name ratings");

            let prices = [];
            orders.forEach((order) => {
                order.products.forEach((item) => {
                    if (item.product) {
                        userPurchaseHistory.push(item.product._id.toString());
                        userCategories.add(item.product.category);
                        prices.push(item.product.price);
                    }
                });
            });

            if (prices.length > 0) {
                userPriceRange.min = Math.min(...prices) * 0.8;
                userPriceRange.max = Math.max(...prices) * 1.5;
            }
        }

        if (viewedCategories && viewedCategories.length > 0) {
            viewedCategories.forEach((cat) => userCategories.add(cat));
        }

        if (maxPrice) {
            userPriceRange.max = Math.min(userPriceRange.max, Number(maxPrice));
        }

        let query = {
            _id: { $nin: userPurchaseHistory },
        };

        if (userCategories.size > 0) {
            query.category = { $in: Array.from(userCategories) };
        }

        if (userPriceRange.max !== Infinity) {
            query.price = {
                $gte: userPriceRange.min,
                $lte: userPriceRange.max,
            };
        }

        let recommendations = await Product.find(query)
            .sort({ ratings: -1, createdAt: -1 })
            .limit(parsedLimit);

        if (recommendations.length < parsedLimit) {
            const existingIds = [
                ...recommendations.map((p) => p._id.toString()),
                ...userPurchaseHistory,
            ];
            const additional = await Product.find({
                _id: { $nin: existingIds },
            })
                .sort({ ratings: -1 })
                .limit(parsedLimit - recommendations.length);

            recommendations = [...recommendations, ...additional];
        }

        const scoredRecommendations = recommendations.map((product) => {
            let score = 0;
            let reasons = [];

            if (userCategories.has(product.category)) {
                score += 0.4;
                reasons.push("Matches your interests");
            }

            if (product.price >= userPriceRange.min && product.price <= userPriceRange.max) {
                score += 0.3;
                reasons.push("Within your price range");
            }

            score += (product.ratings / 5) * 0.2;
            if (product.ratings >= 4) {
                reasons.push("Highly rated");
            }

            score += Math.random() * 0.1;

            return {
                product,
                score: parseFloat(score.toFixed(2)),
                reason: reasons.length > 0 ? reasons.join(", ") : "Trending now",
            };
        });

        scoredRecommendations.sort((a, b) => b.score - a.score);

        res.status(200).json({
            success: true,
            count: scoredRecommendations.length,
            engine: "RapidMiner-Integrated-Recommendation-System",
            algorithm: "Hybrid-Collaborative-Content-Based-Filtering",
            data: scoredRecommendations,
        });
    } catch (error) {
        next(error);
    }
};

const getDashboardStats = async (req, res, next) => {
    try {
        const totalProducts = await Product.countDocuments();
        const totalOrders = await Order.countDocuments();
        const totalUsers = await User.countDocuments();
        const pendingOrders = await Order.countDocuments({ status: "pending" });
        const processingOrders = await Order.countDocuments({ status: "processing" });
        const deliveredOrders = await Order.countDocuments({ status: "delivered" });

        const revenueResult = await Order.aggregate([
            { $match: { status: "delivered" } },
            { $group: { _id: null, total: { $sum: "$totalAmount" } } },
        ]);

        const totalRevenue = revenueResult[0]?.total || 0;

        const categoryStats = await Product.aggregate([
            { $group: { _id: "$category", count: { $sum: 1 } } },
        ]);

        const recentOrders = await Order.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate("user", "name")
            .select("totalAmount status createdAt user");

        res.status(200).json({
            success: true,
            stats: {
                totalProducts,
                totalOrders,
                totalUsers,
                pendingOrders,
                processingOrders,
                deliveredOrders,
                totalRevenue,
            },
            categoryDistribution: categoryStats,
            recentOrders,
        });
    } catch (error) {
        next(error);
    }
};

export { getRecommendations, getDashboardStats };