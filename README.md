# Sistema POS - Punto de Venta

Sistema completo de Punto de Venta (POS) para tiendas de abarrotes, desarrollado con Node.js, Express, React, y SQLite.

## Características Principales

### Módulos Implementados

1. **Autenticación y Roles**
   - Login seguro con JWT
   - Dos roles: Admin y Cajero
   - Permisos diferenciados por rol

2. **Gestión de Productos**
   - CRUD completo de productos
   - Búsqueda por código de barras o nombre
   - Categorización de productos
   - Control de precios (compra y venta)
   - Gestión de IVA por producto
   - Estado activo/inactivo

3. **Control de Inventario**
   - Stock en tiempo real
   - Ajustes manuales de inventario
   - Historial de ajustes
   - Alertas de stock bajo
   - Actualización automática al realizar ventas

4. **Punto de Venta (Caja)**
   - Búsqueda rápida de productos
   - Carrito de compra interactivo
   - Dos métodos de pago: Efectivo y Tarjeta
   - Cálculo automático de cambio
   - Generación de ticket/recibo
   - Impresión de tickets

5. **Historial de Ventas**
   - Listado completo de ventas
   - Filtros por fecha
   - Detalle de cada venta
   - Estadísticas básicas

6. **Reportes**
   - Resumen diario de ventas
   - Desglose por método de pago
   - Ventas por cajero
   - Indicadores clave (KPIs)

7. **Configuración**
   - Datos de la tienda
   - Tasa de IVA predeterminada

## Tecnologías Utilizadas

### Backend
- **Node.js** - Entorno de ejecución
- **Express.js** - Framework web
- **Prisma ORM** - ORM para base de datos
- **SQLite** - Base de datos
- **JWT** - Autenticación
- **bcryptjs** - Encriptación de contraseñas

### Frontend
- **React 18** - Biblioteca de UI
- **Vite** - Build tool y dev server
- **React Router** - Navegación
- **Tailwind CSS** - Estilos
- **Context API** - Gestión de estado

## Estructura del Proyecto

```
POS/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Esquema de base de datos
│   │   └── seed.js            # Datos iniciales
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js    # Configuración de Prisma
│   │   ├── controllers/       # Controladores
│   │   │   ├── authController.js
│   │   │   ├── categoriesController.js
│   │   │   ├── inventoryController.js
│   │   │   ├── productsController.js
│   │   │   ├── salesController.js
│   │   │   ├── settingsController.js
│   │   │   └── usersController.js
│   │   ├── middleware/        # Middlewares
│   │   │   ├── auth.js
│   │   │   └── errorHandler.js
│   │   ├── routes/            # Rutas
│   │   │   ├── auth.js
│   │   │   ├── categories.js
│   │   │   ├── inventory.js
│   │   │   ├── products.js
│   │   │   ├── reports.js
│   │   │   ├── sales.js
│   │   │   ├── settings.js
│   │   │   └── users.js
│   │   └── index.js           # Punto de entrada
│   ├── .env                   # Variables de entorno
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/        # Componentes reutilizables
    │   │   ├── InventoryAdjustmentModal.jsx
    │   │   ├── Layout.jsx
    │   │   ├── ProductModal.jsx
    │   │   ├── ProtectedRoute.jsx
    │   │   └── Receipt.jsx
    │   ├── context/           # Context API
    │   │   └── AuthContext.jsx
    │   ├── pages/             # Páginas
    │   │   ├── Inventory.jsx
    │   │   ├── Login.jsx
    │   │   ├── POS.jsx
    │   │   ├── Products.jsx
    │   │   ├── Reports.jsx
    │   │   ├── Sales.jsx
    │   │   └── Settings.jsx
    │   ├── utils/             # Utilidades
    │   │   ├── api.js         # Cliente API
    │   │   └── format.js      # Funciones de formato
    │   ├── App.jsx            # Componente principal
    │   ├── main.jsx           # Punto de entrada
    │   └── index.css          # Estilos globales
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

## Esquema de Base de Datos

### Tablas Principales

#### User
- **id** - ID único
- **email** - Email (único)
- **password** - Contraseña encriptada
- **name** - Nombre del usuario
- **role** - Rol (admin/cajero)
- **isActive** - Estado del usuario

#### Category
- **id** - ID único
- **name** - Nombre de la categoría

#### Product
- **id** - ID único
- **barcode** - Código de barras (único, opcional)
- **name** - Nombre del producto
- **categoryId** - Referencia a categoría
- **purchasePrice** - Precio de compra
- **salePrice** - Precio de venta
- **taxRate** - Tasa de IVA
- **stockQuantity** - Cantidad en stock
- **isActive** - Estado del producto

#### Sale
- **id** - ID único
- **saleDate** - Fecha y hora de venta
- **subtotal** - Subtotal
- **tax** - IVA
- **total** - Total
- **paymentMethod** - Método de pago (efectivo/tarjeta)
- **amountReceived** - Monto recibido (efectivo)
- **change** - Cambio (efectivo)
- **userId** - Cajero que realizó la venta

#### SaleItem
- **id** - ID único
- **saleId** - Referencia a venta
- **productId** - Referencia a producto
- **quantity** - Cantidad
- **unitPrice** - Precio unitario
- **lineTotal** - Total de la línea

#### InventoryAdjustment
- **id** - ID único
- **productId** - Referencia a producto
- **previousStock** - Stock anterior
- **newStock** - Stock nuevo
- **reason** - Razón del ajuste
- **userId** - Usuario que realizó el ajuste
- **createdAt** - Fecha del ajuste

#### StoreSetting
- **id** - ID único
- **key** - Clave de configuración
- **value** - Valor

## Instalación y Configuración

### Requisitos Previos

- Node.js 18+ y npm instalados
- Git (opcional)

### 1. Clonar o Descargar el Proyecto

```bash
# Si tienes Git
git clone <repository-url>
cd POS

# O descargar y extraer el ZIP
```

### 2. Configurar el Backend

```bash
# Ir al directorio del backend
cd backend

# Instalar dependencias
npm install

# Copiar archivo de configuración (ya existe .env)
# El archivo .env ya está configurado con valores por defecto

# Inicializar la base de datos
npm run db:push

# Poblar la base de datos con datos de prueba
npm run db:seed
```

### 3. Configurar el Frontend

```bash
# Ir al directorio del frontend (desde la raíz del proyecto)
cd ../frontend

# Instalar dependencias
npm install
```

### 4. Ejecutar la Aplicación

Necesitarás dos terminales:

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

El backend estará disponible en: `http://localhost:3000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

El frontend estará disponible en: `http://localhost:5173`

## Uso de la Aplicación

### 1. Iniciar Sesión

Abre tu navegador en `http://localhost:5173`

**Credenciales de prueba:**

- **Administrador:**
  - Email: `admin@pos.com`
  - Contraseña: `123456`

- **Cajero:**
  - Email: `cajero@pos.com`
  - Contraseña: `123456`

### 2. Flujo Completo de Venta

#### Como Administrador:

1. **Verificar Productos Existentes**
   - Navega a "Productos"
   - Verás 15 productos de muestra ya cargados
   - Puedes agregar, editar o desactivar productos

2. **Revisar Inventario**
   - Navega a "Inventario"
   - Verifica el stock de cada producto
   - Ajusta el inventario si es necesario

#### Como Cajero (o Admin):

3. **Realizar una Venta**
   - Navega a "Caja" (POS)
   - Busca un producto por:
     - Código de barras: `7501234567890` (Coca-Cola)
     - Nombre: escribe "coca" y presiona Enter
   - El producto se agregará al carrito
   - Ajusta la cantidad si es necesario con los botones +/-
   - Agrega más productos repitiendo el proceso

4. **Completar el Pago**
   - Selecciona método de pago:
     - **Efectivo**: Ingresa el monto recibido, el sistema calcula el cambio automáticamente
     - **Tarjeta**: Solo confirma el monto
   - Click en "Confirmar Venta"

5. **Ver el Ticket**
   - Se mostrará el ticket de venta
   - Puedes imprimirlo con el botón "Imprimir"
   - Click en "Nueva Venta" para continuar

#### Verificar la Venta:

6. **Historial de Ventas**
   - Navega a "Ventas"
   - Verás todas las ventas realizadas
   - Click en "Ver Detalle" para ver información completa
   - Filtra por rango de fechas

7. **Ver Reportes** (Solo Admin)
   - Navega a "Reportes"
   - Selecciona la fecha de hoy
   - Click en "Generar Reporte"
   - Verás:
     - Total de ventas
     - Ingresos totales
     - Desglose por método de pago
     - Ventas por cajero

8. **Verificar Actualización de Inventario**
   - Vuelve a "Inventario"
   - Verifica que el stock se haya actualizado automáticamente

### 3. Gestión de Productos (Solo Admin)

**Crear un Nuevo Producto:**
1. Navega a "Productos"
2. Click en "+ Nuevo Producto"
3. Completa el formulario:
   - Código de barras (opcional)
   - Nombre
   - Categoría
   - Precio de compra
   - Precio de venta
   - Tasa de IVA
   - Stock inicial
4. Click en "Guardar"

**Editar un Producto:**
1. Click en el icono de lápiz (✏️) en la tabla
2. Modifica los campos necesarios
3. Click en "Guardar"

**Desactivar un Producto:**
1. Click en el icono de basura (🗑️)
2. Confirma la acción

### 4. Gestión de Inventario (Solo Admin)

**Ajustar Stock:**
1. Navega a "Inventario"
2. Click en "Ajustar Stock" en el producto deseado
3. Ingresa el nuevo stock
4. Proporciona una razón (ej: "Conteo físico", "Producto dañado")
5. Click en "Guardar Ajuste"

**Ver Productos con Stock Bajo:**
1. Click en la pestaña "Stock Bajo"
2. Verás productos con menos de 10 unidades

**Ver Historial de Ajustes:**
1. Click en la pestaña "Historial de Ajustes"
2. Verás todos los cambios de inventario realizados

### 5. Configuración de la Tienda (Solo Admin)

1. Navega a "Configuración"
2. Modifica:
   - Nombre de la tienda
   - Dirección
   - Tasa de IVA predeterminada
3. Click en "Guardar Configuración"

Estos datos aparecerán en los tickets de venta.

## API Endpoints

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/me` - Obtener usuario actual

### Usuarios (Admin)
- `GET /api/users` - Listar usuarios
- `POST /api/users` - Crear usuario
- `PUT /api/users/:id` - Actualizar usuario
- `DELETE /api/users/:id` - Desactivar usuario

### Categorías
- `GET /api/categories` - Listar categorías
- `POST /api/categories` - Crear categoría (Admin)
- `PUT /api/categories/:id` - Actualizar categoría (Admin)
- `DELETE /api/categories/:id` - Eliminar categoría (Admin)

### Productos
- `GET /api/products` - Listar productos
- `GET /api/products/:id` - Obtener producto
- `GET /api/products/barcode/:barcode` - Buscar por código de barras
- `POST /api/products` - Crear producto (Admin)
- `PUT /api/products/:id` - Actualizar producto (Admin)
- `DELETE /api/products/:id` - Desactivar producto (Admin)

### Inventario
- `GET /api/inventory/adjustments` - Listar ajustes
- `POST /api/inventory/adjustments` - Crear ajuste (Admin)
- `GET /api/inventory/low-stock` - Productos con stock bajo

### Ventas
- `GET /api/sales` - Listar ventas
- `GET /api/sales/:id` - Obtener venta
- `POST /api/sales` - Crear venta

### Reportes
- `GET /api/reports/daily-summary?date=YYYY-MM-DD` - Resumen diario

### Configuración
- `GET /api/settings` - Obtener configuración
- `PUT /api/settings` - Actualizar configuración (Admin)

## Características de Seguridad

1. **Autenticación JWT**: Todas las rutas protegidas requieren token válido
2. **Contraseñas Encriptadas**: Uso de bcryptjs con salt
3. **Autorización por Roles**: Middleware de verificación de roles
4. **Validación de Datos**: Validación en frontend y backend
5. **Manejo de Errores**: Respuestas de error consistentes

## Datos de Prueba Incluidos

La aplicación viene con datos de prueba pre-cargados:

- **2 Usuarios**: 1 Admin, 1 Cajero
- **5 Categorías**: Bebidas, Abarrotes, Lácteos, Snacks, Limpieza
- **15 Productos**: Varios productos en diferentes categorías con stock
- **Configuración**: Datos básicos de la tienda

## Comandos Útiles

### Backend
```bash
npm run dev          # Iniciar servidor de desarrollo
npm start            # Iniciar servidor de producción
npm run db:push      # Sincronizar esquema con la base de datos
npm run db:seed      # Poblar base de datos con datos de prueba
npm run db:studio    # Abrir Prisma Studio (GUI para la BD)
```

### Frontend
```bash
npm run dev          # Iniciar servidor de desarrollo
npm run build        # Construir para producción
npm run preview      # Previsualizar build de producción
```

## Solución de Problemas

### El backend no inicia
- Verifica que el puerto 3000 esté disponible
- Asegúrate de haber ejecutado `npm run db:push`
- Verifica que el archivo `.env` exista

### El frontend no conecta con el backend
- Verifica que el backend esté corriendo en el puerto 3000
- Revisa la consola del navegador para errores
- Verifica la configuración de proxy en `vite.config.js`

### Error de autenticación
- Limpia el localStorage del navegador
- Vuelve a iniciar sesión
- Verifica que el JWT_SECRET esté configurado en `.env`

### Base de datos corrupta
```bash
# Eliminar base de datos y recrear
cd backend
rm prisma/dev.db
npm run db:push
npm run db:seed
```

## Próximas Mejoras Sugeridas

- [ ] Soporte para descuentos por producto o venta
- [ ] Sistema de devoluciones/refunds
- [ ] Múltiples sucursales
- [ ] Reportes avanzados con gráficas
- [ ] Exportación de reportes a PDF/Excel
- [ ] Sistema de clientes y fidelización
- [ ] Integración con impresoras térmicas
- [ ] Modo oscuro
- [ ] Backup automático de base de datos
- [ ] Notificaciones de stock bajo
- [ ] Códigos de barras personalizados
- [ ] Multi-idioma

## Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## Soporte

Para reportar problemas o sugerencias, por favor crea un issue en el repositorio del proyecto.

---

Desarrollado con ❤️ para tiendas de abarrotes
