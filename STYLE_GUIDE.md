## Guía de Estilo - Dynamics 365 Frontend

### Paleta de Colores Fluent UI

#### Colores Principales
- **Primario Oscuro**: #005A9E (Acciones principales, botones, enlaces)
- **Primario Claro**: #3C7FEB (Estados hover, secundario)
- **Blanco**: #FFFFFF (Fondos principales)
- **Gris Claro**: #F9F9F9 (Fondos secundarios)

#### Colores Neutrales
- **Borde Sutil**: #E5E7EB (Bordes de tarjetas, inputs)
- **Borde Fuerte**: #D0D0D0 (Bordes más prominentes)
- **Texto Primario**: #242424 (Texto principal)
- **Texto Secundario**: #737373 (Texto deshabilitado, subtítulos)

### Tipografía

**Familia**: Inter, Segoe UI, system-ui, sans-serif

**Escalas de Tamaño**:
- Heading Large: 32px, semibold (32/40)
- Heading Medium: 24px, semibold (24/32)
- Heading Small: 20px, semibold (20/28)
- Body Large: 16px, regular (16/24)
- Body Medium: 14px, regular (14/20)
- Body Small: 12px, regular (12/16)

### Espaciado

Sistema de escala 4px:
- xs: 2px
- sm: 4px
- md: 8px
- lg: 16px
- xl: 32px

### Radio de Esquinas

- Small (inputs, pequeños elementos): 2px
- Medium (botones, tarjetas): 4px
- Large (contenedores): 8px

### Sombras

- Subtle: 0 0.5px 1px rgba(0,0,0,0.05)
- Elevation 2: 0 1px 3px rgba(0,0,0,0.1)
- Elevation 4: 0 2px 8px rgba(0,0,0,0.12)
- Elevation 8: 0 4px 16px rgba(0,0,0,0.15)

### Componentes Base

#### Botones

**Primary Button**:
- Background: #005A9E
- Hover: #004578
- Padding: 8px 16px
- Border Radius: 4px
- Sombra: elevation-2

**Secondary Button**:
- Background: #F9F9F9
- Border: 1px #E5E7EB
- Hover: Más opaco
- Padding: 8px 16px

**Subtle Button**:
- Background: Transparent
- Color: #005A9E
- Hover: #F0F8FF

#### Inputs

- Border: 1px #E5E7EB
- Padding: 8px 12px
- Border Radius: 4px
- Focus: Ring azul #005A9E

#### Tarjetas

- Background: #FFFFFF
- Border: 1px #E5E7EB
- Padding: 24px
- Border Radius: 8px
- Sombra: elevation-2

### Restricciones de Diseño

1. **No utilizar emojis** en ninguna parte de la interfaz
2. **Mantener minimalismo** - máximo 3 colores por vista
3. **Coherencia tipográfica** - usar escalas definidas
4. **Accesibilidad** - contraste mínimo AA WCAG
5. **Responsive** - mobile-first approach

### Variables Tailwind

Accede a colores usando:
```tsx
className="bg-primary-700 text-neutral-text-primary border border-neutral-border-subtle"
```

### Transiciones

- Fast: 150ms ease-in-out
- Smooth: 300ms ease-in-out

Clase: `transition-fast` o `transition-smooth`

### Grid y Layouts

- 12 columnas en desktop
- 6 columnas en tablet
- 1 columna en mobile
- Gap estándar: 24px (md:16px, sm:8px)

---
Mantener esta guía actualizada conforme evoluciona el proyecto.
