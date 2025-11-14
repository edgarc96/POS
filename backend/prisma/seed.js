import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('123456', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@pos.com' },
    update: {},
    create: {
      email: 'admin@pos.com',
      password: hashedPassword,
      name: 'Administrador',
      role: 'admin',
    },
  });

  console.log('✅ Admin user created:', admin.email);

  // Create cashier user
  const cashier = await prisma.user.upsert({
    where: { email: 'cajero@pos.com' },
    update: {},
    create: {
      email: 'cajero@pos.com',
      password: hashedPassword,
      name: 'Cajero Principal',
      role: 'cajero',
    },
  });

  console.log('✅ Cashier user created:', cashier.email);

  // Create categories
  const categoryNames = ['Bebidas', 'Abarrotes', 'Lácteos', 'Snacks', 'Limpieza'];
  const categories = [];

  for (const name of categoryNames) {
    const category = await prisma.category.findFirst({ where: { name } });
    if (!category) {
      const newCategory = await prisma.category.create({ data: { name } });
      categories.push(newCategory);
    } else {
      categories.push(category);
    }
  }

  console.log('✅ Categories created:', categories.length);

  // Create sample products
  const products = [
    {
      barcode: '7501234567890',
      name: 'Coca-Cola 600ml',
      categoryId: categories[0].id, // Bebidas
      purchasePrice: 10.00,
      salePrice: 15.00,
      taxRate: 0.16,
      stockQuantity: 50,
    },
    {
      barcode: '7501234567891',
      name: 'Pepsi 600ml',
      categoryId: categories[0].id, // Bebidas
      purchasePrice: 9.50,
      salePrice: 14.00,
      taxRate: 0.16,
      stockQuantity: 45,
    },
    {
      barcode: '7501234567892',
      name: 'Agua Bonafont 1L',
      categoryId: categories[0].id, // Bebidas
      purchasePrice: 6.00,
      salePrice: 10.00,
      taxRate: 0.16,
      stockQuantity: 100,
    },
    {
      barcode: '7501234567893',
      name: 'Arroz La Moderna 1kg',
      categoryId: categories[1].id, // Abarrotes
      purchasePrice: 15.00,
      salePrice: 22.00,
      taxRate: 0.00,
      stockQuantity: 30,
    },
    {
      barcode: '7501234567894',
      name: 'Frijoles La Costeña 560g',
      categoryId: categories[1].id, // Abarrotes
      purchasePrice: 12.00,
      salePrice: 18.00,
      taxRate: 0.00,
      stockQuantity: 40,
    },
    {
      barcode: '7501234567895',
      name: 'Aceite 1-2-3 1L',
      categoryId: categories[1].id, // Abarrotes
      purchasePrice: 25.00,
      salePrice: 35.00,
      taxRate: 0.00,
      stockQuantity: 25,
    },
    {
      barcode: '7501234567896',
      name: 'Leche Lala 1L',
      categoryId: categories[2].id, // Lácteos
      purchasePrice: 18.00,
      salePrice: 25.00,
      taxRate: 0.00,
      stockQuantity: 35,
    },
    {
      barcode: '7501234567897',
      name: 'Yogurt Danone 1L',
      categoryId: categories[2].id, // Lácteos
      purchasePrice: 22.00,
      salePrice: 30.00,
      taxRate: 0.00,
      stockQuantity: 20,
    },
    {
      barcode: '7501234567898',
      name: 'Queso Oaxaca 400g',
      categoryId: categories[2].id, // Lácteos
      purchasePrice: 35.00,
      salePrice: 50.00,
      taxRate: 0.00,
      stockQuantity: 15,
    },
    {
      barcode: '7501234567899',
      name: 'Sabritas Original 45g',
      categoryId: categories[3].id, // Snacks
      purchasePrice: 8.00,
      salePrice: 13.00,
      taxRate: 0.16,
      stockQuantity: 60,
    },
    {
      barcode: '7501234567900',
      name: 'Cheetos Flamin Hot 45g',
      categoryId: categories[3].id, // Snacks
      purchasePrice: 8.50,
      salePrice: 13.00,
      taxRate: 0.16,
      stockQuantity: 55,
    },
    {
      barcode: '7501234567901',
      name: 'Doritos Nacho 45g',
      categoryId: categories[3].id, // Snacks
      purchasePrice: 8.50,
      salePrice: 13.00,
      taxRate: 0.16,
      stockQuantity: 50,
    },
    {
      barcode: '7501234567902',
      name: 'Detergente Ariel 1kg',
      categoryId: categories[4].id, // Limpieza
      purchasePrice: 45.00,
      salePrice: 65.00,
      taxRate: 0.16,
      stockQuantity: 20,
    },
    {
      barcode: '7501234567903',
      name: 'Cloro Cloralex 1L',
      categoryId: categories[4].id, // Limpieza
      purchasePrice: 18.00,
      salePrice: 25.00,
      taxRate: 0.16,
      stockQuantity: 30,
    },
    {
      barcode: '7501234567904',
      name: 'Jabón Roma 200g',
      categoryId: categories[4].id, // Limpieza
      purchasePrice: 10.00,
      salePrice: 15.00,
      taxRate: 0.16,
      stockQuantity: 40,
    },
  ];

  for (const productData of products) {
    await prisma.product.upsert({
      where: { barcode: productData.barcode },
      update: {},
      create: productData,
    });
  }

  console.log('✅ Products created:', products.length);

  // Create store settings
  const settings = [
    { key: 'store_name', value: 'Mi Tienda de Abarrotes' },
    { key: 'store_address', value: 'Calle Principal #123, Colonia Centro, Ciudad, CP 12345' },
    { key: 'default_tax_rate', value: '0.16' },
  ];

  for (const setting of settings) {
    await prisma.storeSetting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
  }

  console.log('✅ Store settings created:', settings.length);
  console.log('🎉 Seed completed successfully!');
  console.log('\n📝 Login credentials:');
  console.log('   Admin: admin@pos.com / 123456');
  console.log('   Cajero: cajero@pos.com / 123456');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
