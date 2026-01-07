# Guía de Uso - Lencey System

## Navegación Principal

### Barra Superior
```
[Lencey System]  [Inventario]  [Clientes]
```

Haz click en cualquier sección para cambiar de vista.

---

## Sección: Inventario

### Descripción
Gestiona el catálogo de productos: Equipos, Materiales y Herramientas.

### Características

#### Tabla de Productos
Muestra todos los productos registrados con:
- **SKU:** Código del producto
- **Nombre:** Descripción del producto
- **Tipo:** EQUIPO, MATERIAL o HERRAMIENTA (con color distintivo)
- **Stock:** Cantidad disponible (rojo si < 10)
- **Precio:** N/A para herramientas, precio para otros
- **Estado:** Estado actual del producto
- **Acciones:** Editar, Eliminar, Asignar (herramientas) o Vender (equipos)

#### Filtros por Tipo
- **Todos:** Muestra todos los productos
- **Equipos:** Solo equipos
- **Materiales:** Solo materiales
- **Herramientas:** Solo herramientas

### Operaciones

#### Agregar Producto
1. Click en "Agregar Producto"
2. Completa el modal:
   - SKU (requerido)
   - Nombre (requerido)
   - Tipo (EQUIPO, MATERIAL, HERRAMIENTA)
   - Stock (número)
   - Precio (número, N/A para herramientas)
   - Si es HERRAMIENTA: Estado (Disponible, En uso, Taller)
   - Si NO es HERRAMIENTA: Toggle "Vendible"
3. Click "Agregar"

#### Editar Producto
1. Click en ícono lápiz (Pencil)
2. Modifica los campos en el modal
3. Click "Actualizar"

#### Eliminar Producto
1. Click en ícono papelera (Trash)
2. Confirma en la ventana emergente
3. Producto se elimina

#### Acciones Especiales

**Para Herramientas:**
- Click en "Asignar" para asignar a un usuario
- Cambiar estado: Disponible, En uso, Taller

**Para Equipos:**
- Click en "Vender" para crear una cotización
- Toggle "Vendible" para permitir/bloquear ventas

---

## Sección: Clientes

### Descripción
Gestiona clientes e instalaciones de aires acondicionados.

### Características

#### Tabla de Clientes
Muestra todos los clientes registrados con:
- **Empresa:** Nombre de la empresa
- **Contacto:** Nombre del contacto principal
- **Teléfono:** Número de teléfono
- **Correo:** Email del cliente
- **Ubicación:** Ciudad
- **Equipos:** Cantidad de equipos instalados (clickeable)
- **Acciones:** Editar, Eliminar

### Operaciones

#### Agregar Cliente
1. Click en "Agregar Cliente"
2. Se abre panel lateral derecho
3. Completa campos REQUERIDOS:
   - Nombre de Empresa
   - Teléfono
   - Correo Electrónico
4. Completa campos OPCIONALES:
   - Calle
   - Ciudad
   - Estado
   - Código Postal
5. Click "Agregar"

#### Editar Cliente
1. Click en "Editar" en la fila del cliente
2. Se abre panel lateral con datos actuales
3. Modifica los campos
4. Click "Actualizar"

#### Eliminar Cliente
1. Click en ícono papelera (Trash) en la fila
2. Confirma en la ventana emergente
3. Cliente se elimina

#### Ver Equipos Instalados
1. Click en el número de equipos (columna "Equipos")
2. Se abre panel lateral con detalles
3. Muestra:
   - Información del cliente
   - Teléfono
   - Email
   - Dirección
   - Lista de aires acondicionados instalados

**Para cada equipo muestra:**
- Nombre del producto
- Cantidad instalada
- Número de serie
- Fecha de instalación
- Próxima fecha de mantenimiento
- Notas adicionales

---

## Paleta de Colores

### Elementos Principales
| Elemento | Color | Código |
|----------|-------|--------|
| Fondo | Blanco | #FFFFFF |
| Texto | Gris oscuro | #1F2937 |
| Texto secundario | Gris | #6B7280 |
| Bordes | Gris claro | #E5E7EB |
| Encabezados | Gris muy claro | #F9F9F9 |

### Acciones y Estados
| Elemento | Color | Código |
|----------|-------|--------|
| Acciones/Enlaces | Azul | #005A9E |
| Fondo acciones | Azul claro | #EFF6FF |
| Eliminar | Rojo | #DC2626 |
| Stock bajo | Rojo | #EF4444 |
| EQUIPO | Verde | #D1FAE5 |
| MATERIAL | Púrpura | #E0E7FF |
| HERRAMIENTA | Rojo | #FEE2E2 |

---

## Atajos Rápidos

| Acción | Atajo |
|--------|-------|
| Navegar a Inventario | Click en "Inventario" |
| Navegar a Clientes | Click en "Clientes" |
| Agregar | Click en botón superior |
| Editar | Click en "Editar" o ícono Pencil |
| Eliminar | Click en ícono Trash |
| Filtrar (Inventario) | Click en pestaña (Todos, Equipos, etc.) |
| Ver detalles (Clientes) | Click en número de equipos |

---

## Mensajes Comunes

### Información
- "Cargando..." - Los datos se están cargando
- "No hay productos/clientes" - La lista está vacía

### Confirmaciones
- "¿Eliminar producto/cliente {nombre}?" - Confirma la eliminación

### Validaciones
- "SKU es requerido" - Falta el código del producto
- "Nombre es requerido" - Falta el nombre
- "Stock no puede ser negativo" - El stock debe ser >= 0
- "Por favor completa los campos requeridos" - Faltan campos en el formulario

---

## Estética y Diseño

### Principios
- **Limpio:** Fondo blanco sin adornos
- **Profesional:** Tipografía clara y consistente
- **Minimalista:** Sin emojis ni elementos decorativos
- **Azul corporativo:** #005A9E para acciones
- **Gris sutil:** Para elementos secundarios

### Componentes
- Botones con bordes definidos
- Tablas con encabezados diferenciados
- Paneles laterales para formularios
- Iconos de lucide-react para acciones
- Modal transparente para confirmaciones

---

## Datos de Ejemplo

### Productos Incluidos
Se incluyen productos de ejemplo si ejecutas `seedInventoryData()`:
- Compresores industriales
- Soldadoras
- Generadores
- Herramientas varias
- Materiales diversos

### Clientes Incluidos
Se incluyen clientes de ejemplo si ejecutas `seedCustomersData()`:
1. Manufactura Industrial XYZ
2. Servicios Técnicos del Noreste
3. Distribuidora de Materiales Primos

---

## Solución de Problemas

### La tabla está vacía
**Solución:**
- Haz click en "Agregar Producto" o "Agregar Cliente"
- O carga datos de ejemplo con `seedInventoryData()` o `seedCustomersData()`

### No puedo editar
**Solución:**
- Verifica que hayas hecho click en el botón correcto
- Espera a que los datos carguen (sin "Cargando...")

### No puedo eliminar
**Solución:**
- Haz click en el ícono papelera (Trash)
- Confirma en la ventana emergente

### El formulario no se guarda
**Solución:**
- Verifica que todos los campos requeridos estén completos
- Revisa la consola del navegador para errores
- Verifica tu conexión a internet

### Stock/Precio mostrando N/A
**Solución:** Normal para herramientas. Los campos de precio no aplican a herramientas.

---

## Configuración

### Tema de Colores
Está definido en la vista con colores específicos. Para cambiar:
- Edita los valores `style={{ color: '#...' }}`
- Mantén la paleta consistente

### Campos del Formulario
Puedes agregar/quitar campos editando:
- `src/views/ClientsView.tsx` (clientes)
- `src/components/ProductModal.tsx` (productos)

### Tablas
Puedes modificar columnas editando el array `columns` en:
- `src/views/InventoryView.tsx`
- `src/views/ClientsView.tsx`

---

## Mantenimiento

### Base de Datos
Los datos se almacenan en Firebase Firestore:
- Colección `products` - Productos del inventario
- Colección `customers` - Clientes e instalaciones

### Copias de Seguridad
Para hacer backup:
1. Exporta datos desde Firebase Console
2. Guarda en lugar seguro
3. Mantén copias periódicas

### Logs
Los errores se muestran en:
- Consola del navegador (F12)
- Alertas en pantalla
- Console.error() en código

---

## Próximas Funcionalidades

En desarrollo o planeadas:
- Búsqueda avanzada
- Reportes y gráficos
- Integración de mapas
- Notificaciones de mantenimiento
- Exportación a PDF/Excel
- Historial de cambios

---

## Soporte

Para reportar problemas o sugerencias:
1. Revisa este documento
2. Consulta la documentación técnica
3. Revisa los ejemplos de código
4. Contacta al equipo de desarrollo

---

**Última actualización:** 6 de enero de 2026  
**Versión:** 1.0  
**Estado:** Activo
