const express = require("express");
const { PrismaClient } = require("@prisma/client");

const app = express();
const prisma = new PrismaClient();

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Backend is running");
});

app.get("/products", async (req, res) => {
    try {
        const { category, cursorId } = req.query;

        const queryOptions = {
            take: 20,
            where: {},
            orderBy: [
                {
                    updatedAt: "desc",
                },
                {
                    id: "desc",
                },
            ],
        };

        // Category filter
        if (category) {
            queryOptions.where.category = category;
        }

        // Cursor pagination
        if (cursorId) {
            queryOptions.cursor = {
                id: cursorId,
            };
            queryOptions.skip = 1;
        }

        const products = await prisma.product.findMany(queryOptions);

        const lastProduct = products[products.length - 1];

        res.status(200).json({
            products,
            nextCursor: lastProduct
                ? {
                    id: lastProduct.id,
                    updatedAt: lastProduct.updatedAt,
                }
                : null,
            count: products.length,
        });
    } catch (error) {
        console.error("Error fetching products:", error);

        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});