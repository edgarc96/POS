import prisma from '../config/database.js';

export const getAllSettings = async (req, res, next) => {
  try {
    const settings = await prisma.storeSetting.findMany();

    // Convert to key-value object
    const settingsObj = {};
    settings.forEach((setting) => {
      settingsObj[setting.key] = setting.value;
    });

    res.json(settingsObj);
  } catch (error) {
    next(error);
  }
};

export const getSetting = async (req, res, next) => {
  try {
    const { key } = req.params;

    const setting = await prisma.storeSetting.findUnique({
      where: { key },
    });

    if (!setting) {
      return res.status(404).json({ error: 'Configuración no encontrada' });
    }

    res.json({ [setting.key]: setting.value });
  } catch (error) {
    next(error);
  }
};

export const updateSetting = async (req, res, next) => {
  try {
    const { key } = req.params;
    const { value } = req.body;

    if (value === undefined) {
      return res.status(400).json({ error: 'Valor es requerido' });
    }

    const setting = await prisma.storeSetting.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value) },
    });

    res.json({ [setting.key]: setting.value });
  } catch (error) {
    next(error);
  }
};

export const updateMultipleSettings = async (req, res, next) => {
  try {
    const settings = req.body;

    if (!settings || typeof settings !== 'object') {
      return res.status(400).json({ error: 'Datos inválidos' });
    }

    const updates = Object.entries(settings).map(([key, value]) =>
      prisma.storeSetting.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) },
      })
    );

    await prisma.$transaction(updates);

    const allSettings = await prisma.storeSetting.findMany();
    const settingsObj = {};
    allSettings.forEach((setting) => {
      settingsObj[setting.key] = setting.value;
    });

    res.json(settingsObj);
  } catch (error) {
    next(error);
  }
};
