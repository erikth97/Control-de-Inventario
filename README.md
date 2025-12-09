# Sistema de Control de Inventario

Sistema de control de inventario desarrollado con React 19, TypeScript y shadcn/ui. Este es el frontend de la Fase 1 del proyecto.

## Características

- 📊 **Dashboard en tiempo real**: Visualización de estadísticas y gráficos de inventario
- 📦 **Gestión de productos**: CRUD completo de productos con validaciones
- ⬇️ **Registro de entradas**: Formulario para registrar entrada de productos al almacén
- ⬆️ **Registro de salidas**: Formulario para registrar salida de productos del almacén
- 🏷️ **Generación de etiquetas QR**: Sistema para generar e imprimir códigos QR
- 📱 **Scanner QR**: Lector de códigos QR para despacho rápido usando la cámara

## Tecnologías

- React 19 (RC)
- TypeScript
- Vite
- shadcn/ui
- Tailwind CSS
- Zustand (estado global)
- Recharts (gráficos)
- qrcode (generación de QR)
- html5-qrcode (lectura de QR)

## Instalación

```bash
# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev

# Compilar para producción
npm run build

# Vista previa de producción
npm run preview
```

## Estructura del Proyecto

```
src/
├── components/
│   ├── ui/              # Componentes de shadcn/ui
│   └── Layout.tsx       # Layout principal con navegación
├── pages/
│   ├── Dashboard.tsx    # Panel de control con estadísticas
│   ├── Products.tsx     # Gestión de productos
│   ├── Entry.tsx        # Registro de entradas
│   ├── Exit.tsx         # Registro de salidas
│   ├── Labels.tsx       # Generación de etiquetas QR
│   └── Scanner.tsx      # Scanner QR para despacho
├── store/
│   └── inventoryStore.ts # Estado global con Zustand
├── types/
│   └── index.ts         # Tipos TypeScript
└── lib/
    └── utils.ts         # Utilidades
```

## Funcionalidades Principales

### Dashboard
- Visualización de estadísticas en tiempo real
- Gráficos de movimientos (últimos 7 días)
- Distribución por categorías
- Alertas de stock bajo
- Transacciones recientes

### Productos
- Crear, editar y eliminar productos
- Búsqueda y filtrado
- Validación de stock mínimo/máximo
- Información detallada (SKU, categoría, ubicación, precio)

### Entrada/Salida
- Formularios validados para registro de movimientos
- Visualización de stock en tiempo real
- Alertas de stock bajo/exceso
- Historial de operador

### Etiquetas QR
- Generación de códigos QR para productos
- Vista previa de etiquetas
- Descarga e impresión
- Historial de etiquetas generadas

### Scanner QR
- Lectura de códigos QR con cámara
- Despacho rápido de productos
- Validación de stock
- Registro automático de salidas

## Notas de Desarrollo

- El estado se maneja localmente con Zustand (sin backend en Fase 1)
- Los datos se pierden al recargar la página
- El scanner QR requiere permisos de cámara
- Compatible con navegadores modernos

## Próximas Fases

- Fase 2: Backend con API REST
- Fase 3: Persistencia de datos
- Fase 4: Autenticación y usuarios
- Fase 5: Reportes avanzados
