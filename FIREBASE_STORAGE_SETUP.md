# Firebase Storage - Configuración de Evidencias Fotográficas

## Descripción General

El sistema ahora permite que los técnicos carguen hasta 3 fotos de evidencia por orden de servicio. Las fotos se almacenan organizadamente en Firebase Storage bajo la estructura:

```
serviceOrders/
├── {customerId}/
│   └── {serviceOrderId}/
│       ├── {timestamp}-photo1.jpg
│       ├── {timestamp}-photo2.jpg
│       └── {timestamp}-photo3.jpg
```

## Funcionalidad Implementada

### 1. **Componente PhotoUpload** (`src/components/PhotoUpload.tsx`)
- ✅ Interfaz drag-and-drop para cargar fotos
- ✅ Captura directa desde cámara en móvil (`capture="environment"`)
- ✅ Máximo 3 fotos por orden de servicio
- ✅ Preview minimalista de la foto antes de cargar
- ✅ Galería con thumbnails de fotos subidas
- ✅ Opción para eliminar fotos
- ✅ Indicador de carga durante el envío

### 2. **Componente PhotoGallery** (`src/components/PhotoGallery.tsx`)
- ✅ Vista compacta (miniaturas pequeñas en fila) - para resumen
- ✅ Vista normal (grid de fotos) - para detalles
- ✅ Links directos a fotos en Storage
- ✅ Contador "+N" para fotos restantes
- ✅ Hover effects para mejor UX
- ✅ Responsive design

### 3. **Servicio de Storage** (`src/firebase/storageService.ts`)
Funciones principales:
- `uploadServicePhoto(customerId, serviceOrderId, file)` - Subir foto
- `deleteServicePhoto(customerId, serviceOrderId, fileName)` - Eliminar foto
- `listServicePhotos(customerId, serviceOrderId)` - Listar fotos
- `getPhotoDownloadURL(customerId, serviceOrderId, fileName)` - Obtener URL

### 4. **Integración en Órdenes de Servicio**
- ✅ Campo `evidences: ServicePhotoEvidence[]` agregado a `ServiceOrder`
- ✅ Dialog de finalización incluye `PhotoUpload`
- ✅ Columna "Evidencias" en tabla de órdenes muestra conteo de fotos (ej: "2/3")
- ✅ En móvil, galería compacta de fotos en resumen de orden completada
- ✅ Fotos se guardan cuando se completa la orden

## Configuración de Firebase Storage

### Paso 1: Habilitar Storage en Firebase Console

1. Ve a [Firebase Console](https://console.firebase.google.com)
2. Selecciona tu proyecto "lenceysystem"
3. En el menú izquierdo, ve a **Build** → **Storage**
4. Haz clic en **Create Bucket**
5. Acepta la ubicación por defecto (mismo como tu Firestore)
6. Finaliza la creación

### Paso 2: Aplicar Reglas de Seguridad

En Firebase Console:
1. Abre el bucket de Storage
2. Ve a la pestaña **Rules**
3. Reemplaza el contenido con las reglas de `firebase.storage.rules` de este repositorio:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /serviceOrders/{customerId}/{serviceOrderId}/{fileName} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
                      request.resource.size < 5 * 1024 * 1024 &&
                      request.resource.contentType.matches('image/.*');
      allow delete: if request.auth != null;
    }
    match /{allPaths=**} {
      allow read, write: if false;
    }
  }
}
```

4. Haz clic en **Publish**

### Paso 3: Verificar Variables de Entorno

Asegúrate que tu `.env.local` contiene:

```env
VITE_FIREBASE_STORAGE_BUCKET=lenceysystem.appspot.com
```

(Ajusta según tu bucket real)

## Uso desde la UI

### Para Técnicos - Cargar Fotos

1. Abre una orden de servicio en estado "EN_EJECUCIÓN"
2. Haz clic en **"Finalizar Orden"**
3. Completa la devolución de herramientas
4. En la sección **"Evidencias Fotográficas"**:
   - Arrastra fotos o haz clic para seleccionar
   - En móvil, selecciona **"Capturar desde cámara"**
   - Máximo 3 fotos por orden
   - Verifica las fotos en el preview
5. Haz clic en **"Confirmar Finalización"** para guardar

### Para Supervisores - Ver Evidencias

1. En la tabla de órdenes, mira la columna **"Evidencias"**
   - Muestra ej: "2/3" si hay 2 fotos subidas
2. En órdenes completadas (móvil):
   - Se muestran miniaturas de las fotos
   - Haz clic en una foto para verla a tamaño completo
3. En desktop:
   - Puedes ver el conteo de fotos en la tabla
   - Haz clic en las miniaturas para expandir

## Límites y Restricciones

| Propiedad | Valor |
|-----------|-------|
| Fotos máx por orden | 3 |
| Tamaño máx por foto | 5 MB |
| Formatos permitidos | JPG, PNG, WebP |
| Ruta almacenamiento | `serviceOrders/{customerId}/{serviceOrderId}/` |
| Autenticación requerida | Sí (usuario autenticado) |

## Estructura de Datos

### ServicePhotoEvidence
```typescript
interface ServicePhotoEvidence {
  url: string;              // URL descargable de Storage
  fileName: string;         // Nombre original del archivo
  timestamp: Date;          // Fecha y hora de subida
  size: number;             // Tamaño en bytes
  contentType: string;      // Tipo MIME (ej: image/jpeg)
}
```

### ServiceOrder (actualizado)
```typescript
interface ServiceOrder {
  // ... campos existentes ...
  evidences?: ServicePhotoEvidence[];  // Array de fotos (máx 3)
}
```

## Troubleshooting

### "Error de autenticación al subir foto"
- Verifica que el usuario está autenticado
- Revisa las reglas de Storage en Firebase Console

### "Foto no aparece después de subir"
- Espera unos segundos (puede tomar tiempo en sincronizar)
- Recarga la página
- Verifica que el archivo es una imagen válida

### "No puedo subir foto desde cámara en móvil"
- En iOS/Safari: requiere HTTPS
- En Android: requiere permisos de cámara
- Intenta con drag-and-drop como alternativa

### "Las fotos desaparecen después de eliminarlas"
- Las fotos se eliminan de Storage pero no del historial
- Para un borrado permanente, espera 24-48 horas

## Ejemplo de Integración en Código

### Cargar foto
```typescript
import { uploadServicePhoto } from '@/firebase';

const handlePhotoSelect = async (file: File) => {
  const photo = await uploadServicePhoto(
    customerId,
    serviceOrderId,
    file
  );
  console.log('Foto subida:', photo.url);
};
```

### Mostrar galería
```tsx
import { PhotoGallery } from '@/components';

<PhotoGallery 
  photos={order.evidences} 
  compact={true}  // Para vista minimizada
  maxDisplay={3}
/>
```

## Costos

- **Storage**: Google ofrece 5 GB gratuitos por mes
- **Descargas**: Primeros 1 GB gratis, luego $0.12/GB

Para este caso de uso (máx 3 fotos x 1 MB = 3 MB por orden), el costo será prácticamente nulo.

## Próximas Mejoras Sugeridas

- [ ] Comprensión automática de imágenes
- [ ] Generación de thumbnails en servidor
- [ ] Caché de galería para mejor performance
- [ ] Marcas de agua con información de la orden
- [ ] Exportación de fotos a PDF en resumen de orden
- [ ] Comparación antes/después de servicios

---

**Versión**: 1.0  
**Último actualizado**: Enero 2026  
**Estado**: Producción ✅
