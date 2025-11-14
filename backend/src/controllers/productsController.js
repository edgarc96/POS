import prisma from '../config/database.js';

export const getAllProducts = async (req, res, next) => {
  try {
    const { search, categoryId, isActive } = req.query;

    const where = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { barcode: { contains: search } },
      ];
    }

    if (categoryId) {
      where.categoryId = parseInt(categoryId);
    }

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    res.json(products);
  } catch (error) {
    next(error);
  }
};

export const getProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await prisma.product.findUnique({
      where: { id: parseInt(id) },
      include: {
        category: true,
      },
    });

    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
};

export const getProductByBarcode = async (req, res, next) => {
  try {
    const { barcode } = req.params;

    const product = await prisma.product.findUnique({
      where: { barcode },
      include: {
        category: true,
      },
    });

    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    if (!product.isActive) {
      return res.status(400).json({ error: 'Producto inactivo' });
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const {
      barcode,
      name,
      categoryId,
      purchasePrice,
      salePrice,
      taxRate,
      stockQuantity,
    } = req.body;

    if (!name || !categoryId || purchasePrice === undefined || salePrice === undefined) {
      return res.status(400).json({ error: 'Campos requeridos faltantes' });
    }

    // Check if barcode is unique
    if (barcode) {
      const existing = await prisma.product.findUnique({
        where: { barcode },
      });

      if (existing) {
        return res.status(400).json({ error: 'El código de barras ya existe' });
      }
    }

    const product = await prisma.product.create({
      data: {
        barcode: barcode || null,
        name,
        categoryId: parseInt(categoryId),
        purchasePrice: parseFloat(purchasePrice),
        salePrice: parseFloat(salePrice),
        taxRate: taxRate !== undefined ? parseFloat(taxRate) : 0.16,
        stockQuantity: stockQuantity !== undefined ? parseInt(stockQuantity) : 0,
      },
      include: {
        category: true,
      },
    });

    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      barcode,
      name,
      categoryId,
      purchasePrice,
      salePrice,
      taxRate,
      stockQuantity,
      isActive,
    } = req.body;

    const updateData = {};

    if (barcode !== undefined) {
      // Check if barcode is unique
      if (barcode) {
        const existing = await prisma.product.findUnique({
          where: { barcode },
        });

        if (existing && existing.id !== parseInt(id)) {
          return res.status(400).json({ error: 'El código de barras ya existe' });
        }
      }
      updateData.barcode = barcode || null;
    }

    if (name) updateData.name = name;
    if (categoryId) updateData.categoryId = parseInt(categoryId);
    if (purchasePrice !== undefined) updateData.purchasePrice = parseFloat(purchasePrice);
    if (salePrice !== undefined) updateData.salePrice = parseFloat(salePrice);
    if (taxRate !== undefined) updateData.taxRate = parseFloat(taxRate);
    if (stockQuantity !== undefined) updateData.stockQuantity = parseInt(stockQuantity);
    if (typeof isActive === 'boolean') updateData.isActive = isActive;

    const product = await prisma.product.update({
      where: { id: parseInt(id) },
      data: updateData,
      include: {
        category: true,
      },
    });

    res.json(product);
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Don't actually delete, just deactivate
    await prisma.product.update({
      where: { id: parseInt(id) },
      data: { isActive: false },
    });

    res.json({ message: 'Producto desactivado exitosamente' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    next(error);
  }
};
