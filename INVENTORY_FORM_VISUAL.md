# InventoryForm - Guía Visual

## Vista General del Panel

```
┌─────────────────────────────────────────┐
│  Agregar Producto                    ✕  │
├─────────────────────────────────────────┤
│                                         │
│  SKU *                                  │
│  [___________________________]          │
│                                         │
│  Nombre *                               │
│  [___________________________]          │
│                                         │
│  Tipo *                                 │
│  [Seleccionar tipo ▼]                   │
│   ├─ Equipo                             │
│   ├─ Material                           │
│   └─ Herramienta                        │
│                                         │
│  Stock *                                │
│  [____________]                         │
│                                         │
│  Precio de Venta *                      │
│  [$ ____________]                       │
│                                         │
│  ☑ Este producto puede ser vendido     │
│                                         │
├─────────────────────────────────────────┤
│                      [Cancelar] [Agregar]│
└─────────────────────────────────────────┘
```

---

## Cuando Selecciona EQUIPO

```
┌─────────────────────────────────────────┐
│  Agregar Producto                    ✕  │
├─────────────────────────────────────────┤
│                                         │
│  SKU *                                  │
│  [EQ-001____________]                   │
│                                         │
│  Nombre *                               │
│  [Aire Acondicionado________]           │
│                                         │
│  Tipo *                                 │
│  [Equipo ▼]                             │
│                                         │
│  ⚙️ CAMPOS ADICIONALES PARA EQUIPO     │
│                                         │
│  Marca *                                │
│  [LG______________]                     │
│                                         │
│  BTU *                                  │
│  [12000____________]                    │
│                                         │
│  Tipo de Gas                            │
│  [R410A ▼]                              │
│   ├─ R22                                │
│   ├─ R410A                              │
│   └─ R32                                │
│                                         │
│  Stock *                                │
│  [___5____]                             │
│                                         │
│  Precio de Venta *                      │
│  [$ ____299.99____]                     │
│                                         │
│  ☑ Este producto puede ser vendido     │
│                                         │
├─────────────────────────────────────────┤
│                      [Cancelar] [Agregar]│
└─────────────────────────────────────────┘
```

---

## Cuando Selecciona HERRAMIENTA

```
┌─────────────────────────────────────────┐
│  Agregar Producto                    ✕  │
├─────────────────────────────────────────┤
│                                         │
│  SKU *                                  │
│  [HER-001__________]                    │
│                                         │
│  Nombre *                               │
│  [Sierra Circular___]                   │
│                                         │
│  Tipo *                                 │
│  [Herramienta ▼]                        │
│                                         │
│  Stock *                                │
│  [___2____]                             │
│                                         │
│  Precio de Referencia                   │
│  [$ ____125.00____]                     │
│                                         │
│  ℹ️  Las herramientas no son vendibles. │
│  El precio se usa solo para referencia  │
│  de valor.                              │
│                                         │
│  Estado Inicial *                       │
│  [Disponible ▼]                         │
│   ├─ Disponible                         │
│   ├─ En uso                             │
│   └─ Taller                             │
│                                         │
├─────────────────────────────────────────┤
│                      [Cancelar] [Agregar]│
└─────────────────────────────────────────┘
```

---

## Cuando Selecciona MATERIAL

```
┌─────────────────────────────────────────┐
│  Agregar Producto                    ✕  │
├─────────────────────────────────────────┤
│                                         │
│  SKU *                                  │
│  [MAT-001__________]                    │
│                                         │
│  Nombre *                               │
│  [Tornillos Phillips____]               │
│                                         │
│  Tipo *                                 │
│  [Material ▼]                           │
│                                         │
│  Stock *                                │
│  [___150___]                            │
│                                         │
│  Precio de Venta *                      │
│  [$ ____12.50____]                      │
│                                         │
│  ☑ Este producto puede ser vendido     │
│                                         │
├─────────────────────────────────────────┤
│                      [Cancelar] [Agregar]│
└─────────────────────────────────────────┘
```

---

## Estados de Error

### Error 1: SKU Duplicado
```
┌─────────────────────────────────────────┐
│  Agregar Producto                    ✕  │
├─────────────────────────────────────────┤
│                                         │
│  ⚠️ Error al guardar el producto      │
│  Este SKU ya existe en el inventario    │
│                                         │
│  SKU *                                  │
│  [EQ-001____________]                   │
│  ❌ Este SKU ya existe en el inventario│
│                                         │
│  ...rest of form...                    │
└─────────────────────────────────────────┘
```

### Error 2: Campos Requeridos
```
┌─────────────────────────────────────────┐
│  Agregar Producto                    ✕  │
├─────────────────────────────────────────┤
│                                         │
│  Nombre *                               │
│  [___________________________]          │
│  ❌ Nombre es requerido                │
│                                         │
│  Tipo *                                 │
│  [Equipo ▼]                             │
│                                         │
│  Marca *                                │
│  [___________________________]          │
│  ❌ Marca es requerida para equipos   │
│                                         │
│  BTU *                                  │
│  [___________________________]          │
│  ❌ BTU es requerido para equipos     │
│                                         │
│  ...                                    │
└─────────────────────────────────────────┘
```

### Error 3: Valores Inválidos
```
┌─────────────────────────────────────────┐
│  Agregar Producto                    ✕  │
├─────────────────────────────────────────┤
│                                         │
│  Stock *                                │
│  [-5_______________]                    │
│  ❌ Stock no puede ser negativo       │
│                                         │
│  Precio de Venta *                      │
│  [$ __-99.99______]                     │
│  ❌ Precio no puede ser negativo      │
│                                         │
│  ...                                    │
└─────────────────────────────────────────┘
```

---

## Botones en Diferentes Estados

### Estado Normal (Formulario vacío)
```
[Cancelar] [Agregar] ← Botón habilitado
```

### Estado Guardando
```
[Cancelar] [Agregar] ← Botón deshabilitado (gris)
Spinner en el botón
```

### Estado Editando
```
[Cancelar] [Actualizar] ← Texto cambia
Campos precompletados
```

---

## Validaciones en Tiempo Real

### Al salir del campo SKU
- Se valida si existe
- Muestra error si duplicado
- Color rojo en borde del campo

### Al cambiar Tipo
- Campos adicionales aparecen/desaparecen con animación
- Valores se resetean si es necesario
- Validaciones se recalculan

### Al cambiar valores numéricos
- Valida al salir del campo
- No permite caracteres inválidos
- Muestra error si negativo

---

## Flujo de Interacción Completo

### Crear Producto EQUIPO

1. **Usuario abre el form**
   ```
   Click "Agregar Producto" → Panel abre
   ```

2. **Completa SKU**
   ```
   Campo: [EQ-AC-001_____]
   Al salir: Valida unicidad ✓
   ```

3. **Ingresa Nombre**
   ```
   Campo: [LG Aire Acondicionado 12000 BTU]
   ```

4. **Selecciona Tipo**
   ```
   Tipo: [Equipo ▼]
   → Aparecen campos: Marca, BTU, Tipo de Gas
   ```

5. **Completa Marca**
   ```
   Campo: [LG___]
   ```

6. **Ingresa BTU**
   ```
   Campo: [12000___]
   ```

7. **Selecciona Tipo de Gas**
   ```
   Tipo: [R410A ▼]
   ```

8. **Especifica Stock**
   ```
   Campo: [___3____]
   Validación: ≥ 0 ✓
   ```

9. **Ingresa Precio**
   ```
   Campo: [$ ____299.99___]
   Validación: ≥ 0 ✓
   ```

10. **Marca como Vendible**
    ```
    ☑ Este producto puede ser vendido
    ```

11. **Click Agregar**
    ```
    Validaciones completas:
    ✓ SKU único
    ✓ Nombre requerido
    ✓ Marca requerida
    ✓ BTU requerido
    ✓ Stock ≥ 0
    ✓ Precio ≥ 0
    
    Envía a Firebase → Tabla se recarga
    ```

---

## Comparativa de Vistas

| Acción | ProductModal | InventoryForm |
|--------|-------------|---|
| Abre como | Modal centrado | Panel lateral |
| Tamaño | 500px | Medium panel |
| SKU validación | No | ✓ Único |
| Dinámico | No | ✓ Por tipo |
| Campos adicionales | No | ✓ Marca/BTU |
| Estado herramienta | Modal simple | ✓ Con info |
| Animación | Fade | Slide |
| Footer fijo | No | ✓ Sí |

---

## Accesibilidad

- ✅ Labels correctamente asociados
- ✅ Campos requeridos marcados con *
- ✅ Mensajes de error descriptivos
- ✅ Tab navigation funcional
- ✅ Contrast ratio WCAG AA
- ✅ Iconos con texto de soporte

---

## Responsive

- Móvil: Panel se expande 90% del ancho
- Tablet: Panel 500px
- Desktop: Panel 600px
- Scroll interno si es muy largo

---

## Animaciones

- Panel desliza desde la derecha (200ms)
- Campos dinámicos fade in/out (150ms)
- Errores vibran levemente
- Botones cambian color al guardar

¡Interfaz moderna y profesional!
