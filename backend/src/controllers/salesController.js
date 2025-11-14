import prisma from '../config/database.js';

export const getAllSales = async (req, res, next) => {
  try {
    const { startDate, endDate, userId, paymentMethod, limit = 100 } = req.query;

    const where = {};

    if (startDate || endDate) {
      where.saleDate = {};
      if (startDate) {
        where.saleDate.gte = new Date(startDate);
      }
      if (endDate) {
        const endDateTime = new Date(endDate);
        endDateTime.setHours(23, 59, 59, 999);
        where.saleDate.lte = endDateTime;
      }
    }

    if (userId) {
      where.userId = parseInt(userId);
    }

    if (paymentMethod) {
      where.paymentMethod = paymentMethod;
    }

    const sales = await prisma.sale.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        saleItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                barcode: true,
              },
            },
          },
        },
      },
      orderBy: { saleDate: 'desc' },
      take: parseInt(limit),
    });

    res.json(sales);
  } catch (error) {
    next(error);
  }
};

export const getSale = async (req, res, next) => {
  try {
    const { id } = req.params;

    const sale = await prisma.sale.findUnique({
      where: { id: parseInt(id) },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        saleItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                barcode: true,
              },
            },
          },
        },
      },
    });

    if (!sale) {
      return res.status(404).json({ error: 'Venta no encontrada' });
    }

    res.json(sale);
  } catch (error) {
    next(error);
  }
};

export const createSale = async (req, res, next) => {
  try {
    const { items, paymentMethod, amountReceived } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Debe incluir al menos un producto' });
    }

    if (!paymentMethod || !['efectivo', 'tarjeta'].includes(paymentMethod)) {
      return res.status(400).json({ error: 'Método de pago inválido' });
    }

    // Validate all products exist and have enough stock
    const productIds = items.map((item) => item.productId);
    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        isActive: true,
      },
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({ error: 'Uno o más productos no están disponibles' });
    }

    // Check stock availability
    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      if (product.stockQuantity < item.quantity) {
        return res.status(400).json({
          error: `Stock insuficiente para ${product.name}. Disponible: ${product.stockQuantity}`,
        });
      }
    }

    // Calculate totals
    let subtotal = 0;
    let tax = 0;

    const saleItemsData = items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      const lineTotal = product.salePrice * item.quantity;
      const lineTax = lineTotal * product.taxRate;

      subtotal += lineTotal;
      tax += lineTax;

      return {
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: product.salePrice,
        lineTotal,
      };
    });

    const total = subtotal + tax;

    // Validate cash payment
    let change = null;
    if (paymentMethod === 'efectivo') {
      if (!amountReceived || amountReceived < total) {
        return res.status(400).json({ error: 'Monto recibido insuficiente' });
      }
      change = amountReceived - total;
    }

    // Create sale and update stock in a transaction
    const sale = await prisma.$transaction(async (tx) => {
      // Create the sale
      const newSale = await tx.sale.create({
        data: {
          subtotal,
          tax,
          total,
          paymentMethod,
          amountReceived: paymentMethod === 'efectivo' ? amountReceived : null,
          change: change,
          userId: req.user.id,
          saleItems: {
            create: saleItemsData,
          },
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
          saleItems: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  barcode: true,
                },
              },
            },
          },
        },
      });

      // Update stock for each product
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stockQuantity: {
              decrement: item.quantity,
            },
          },
        });
      }

      return newSale;
    });

    res.status(201).json(sale);
  } catch (error) {
    next(error);
  }
};

export const getDailySummary = async (req, res, next) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ error: 'Fecha es requerida' });
    }

    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    const sales = await prisma.sale.findMany({
      where: {
        saleDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const totalSales = sales.length;
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);

    const byPaymentMethod = {
      efectivo: {
        count: 0,
        total: 0,
      },
      tarjeta: {
        count: 0,
        total: 0,
      },
    };

    sales.forEach((sale) => {
      byPaymentMethod[sale.paymentMethod].count += 1;
      byPaymentMethod[sale.paymentMethod].total += sale.total;
    });

    const byCashier = {};
    sales.forEach((sale) => {
      if (!byCashier[sale.user.id]) {
        byCashier[sale.user.id] = {
          userId: sale.user.id,
          userName: sale.user.name,
          count: 0,
          total: 0,
        };
      }
      byCashier[sale.user.id].count += 1;
      byCashier[sale.user.id].total += sale.total;
    });

    res.json({
      date,
      totalSales,
      totalRevenue,
      byPaymentMethod,
      byCashier: Object.values(byCashier),
    });
  } catch (error) {
    next(error);
  }
};
