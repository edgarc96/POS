import prisma from '../config/database.js';

export const getInventoryAdjustments = async (req, res, next) => {
  try {
    const { productId, limit = 50 } = req.query;

    const where = {};
    if (productId) {
      where.productId = parseInt(productId);
    }

    const adjustments = await prisma.inventoryAdjustment.findMany({
      where,
      include: {
        product: {
          select: {
            id: true,
            name: true,
            barcode: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit),
    });

    res.json(adjustments);
  } catch (error) {
    next(error);
  }
};

export const createInventoryAdjustment = async (req, res, next) => {
  try {
    const { productId, newStock, reason } = req.body;

    if (!productId || newStock === undefined || !reason) {
      return res.status(400).json({ error: 'Campos requeridos faltantes' });
    }

    const product = await prisma.product.findUnique({
      where: { id: parseInt(productId) },
    });

    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    const previousStock = product.stockQuantity;
    const newStockInt = parseInt(newStock);

    // Create adjustment record and update product stock in a transaction
    const [adjustment] = await prisma.$transaction([
      prisma.inventoryAdjustment.create({
        data: {
          productId: parseInt(productId),
          previousStock,
          newStock: newStockInt,
          reason,
          userId: req.user.id,
        },
        include: {
          product: {
            select: {
              id: true,
              name: true,
              barcode: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      prisma.product.update({
        where: { id: parseInt(productId) },
        data: { stockQuantity: newStockInt },
      }),
    ]);

    res.status(201).json(adjustment);
  } catch (error) {
    next(error);
  }
};

export const getLowStockProducts = async (req, res, next) => {
  try {
    const { threshold = 10 } = req.query;

    const products = await prisma.product.findMany({
      where: {
        stockQuantity: {
          lte: parseInt(threshold),
        },
        isActive: true,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { stockQuantity: 'asc' },
    });

    res.json(products);
  } catch (error) {
    next(error);
  }
};
