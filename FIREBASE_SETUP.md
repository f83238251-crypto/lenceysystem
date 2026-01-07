# Configuración de Firebase - Guía Rápida

## Error Actual

```
FirebaseError: Firebase: Error (auth/invalid-api-key)
```

Este error ocurre porque las credenciales de Firebase no están configuradas. Sigue estos pasos:

## Pasos para Configurar Firebase

### 1. Crear un Proyecto en Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Haz clic en "Crear proyecto"
3. Ingresa un nombre (ej: "Lencey System")
4. Continúa con las opciones por defecto
5. Crea el proyecto

### 2. Obtener Credenciales

1. En la consola de Firebase, haz clic en el icono de engranaje (⚙️) arriba a la izquierda
2. Selecciona "Configuración del proyecto"
3. Ve a la pestaña "Aplicaciones"
4. Haz clic en "Crear aplicación" → Web (</> símbolo)
5. Dale un nombre (ej: "Lencey Frontend")
6. Copia el objeto de configuración que aparece:

```javascript
const firebaseConfig = {
  apiKey: "tu_api_key_aqui",
  authDomain: "tu_project.firebaseapp.com",
  projectId: "tu_project_id",
  storageBucket: "tu_project.appspot.com",
  messagingSenderId: "tu_sender_id",
  appId: "tu_app_id"
};
```

### 3. Crear Archivo .env

En la raíz del proyecto `c:\lenceysystem`, crea un archivo llamado `.env`:

```env
VITE_FIREBASE_API_KEY=tu_api_key_aqui
VITE_FIREBASE_AUTH_DOMAIN=tu_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu_project_id
VITE_FIREBASE_STORAGE_BUCKET=tu_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
VITE_FIREBASE_APP_ID=tu_app_id
```

Reemplaza los valores con los obtenidos en Firebase Console.

### 4. Habilitar Firestore

1. En Firebase Console, ve a "Firestore Database"
2. Haz clic en "Crear base de datos"
3. Selecciona modo "Iniciar en modo de prueba"
4. Elige la región más cercana (ej: us-central1)
5. Haz clic en "Crear"

### 5. Habilitar Autenticación (Opcional para ahora)

1. En Firebase Console, ve a "Autenticación"
2. Haz clic en "Comenzar"
3. En Proveedores de signos, habilita "Correo electrónico/Contraseña"

### 6. Crear Colección de Productos

1. En Firestore Database, haz clic en "Crear colección"
2. Nombre: `products`
3. Haz clic en "Siguiente"
4. Crea el primer documento (manual o usa la app después)

### 7. Reinicia el Dev Server

1. Detén el servidor actual (Ctrl+C en terminal)
2. Ejecuta de nuevo:
   ```bash
   npm run dev
   ```
3. Abre [http://localhost:5173](http://localhost:5173)

## Verificar Conexión

En la consola del navegador (F12), no deberías ver errores de Firebase.

Si ves:
```
✓ Productos cargados
```

¡Significa que la conexión es exitosa!

## Estructura Recomendada en Firestore

Después de configurar, tu estructura debería verse así:

```
firestore/
├── products/ (colección)
│   ├── doc1
│   │   ├── sku: "EQ-001"
│   │   ├── name: "Equipo 1"
│   │   ├── type: "EQUIPO"
│   │   ├── stock: 5
│   │   ├── price: 99.99
│   │   ├── isSaleable: true
│   │   ├── createdAt: timestamp
│   │   └── updatedAt: timestamp
│   │
│   └── doc2
│       └── ... más productos
```

## Cargar Datos de Prueba

Una vez que Firebase esté configurado, puedes cargar datos de ejemplo:

1. Abre la consola del navegador (F12)
2. Ve a la pestaña "Console"
3. Ejecuta:

```javascript
import { seedInventoryData } from '@/firebase';
await seedInventoryData();
```

O usa directamente en un componente temporal durante desarrollo.

## Seguridad en Firestore

Para desarrollo, estas reglas son suficientes:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

**Nota**: En producción, necesitarás reglas más restrictivas.

## Solución de Problemas

### "Permission denied"
- Verifica que Firestore esté en modo prueba
- Revisa las reglas de seguridad

### "Collection products not found"
- Crea manualmente la colección "products" en Firestore

### "Invalid API Key"
- Verifica que copiaste correctamente en `.env`
- Revisa que no tengas espacios extra
- Reinicia el dev server después de cambiar `.env`

### Variables de entorno no se cargan
- Asegúrate que el archivo se llama exactamente `.env` (no .env.local)
- Colócalo en la raíz del proyecto (al lado de package.json)
- Reinicia el servidor

## Referencia de Configuración

| Variable | Valor |
|----------|-------|
| `VITE_FIREBASE_API_KEY` | De Firebase Console → Project Settings |
| `VITE_FIREBASE_AUTH_DOMAIN` | `tu-proyecto.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Tu ID de proyecto |
| `VITE_FIREBASE_STORAGE_BUCKET` | `tu-proyecto.appspot.com` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | De Project Settings |
| `VITE_FIREBASE_APP_ID` | De Project Settings |

## Próximo Paso

Una vez que Firebase esté configurado, puedes:

1. ✓ Crear productos con "Agregar Producto"
2. ✓ Ver productos en la tabla
3. ✓ Editar productos existentes
4. ✓ Eliminar productos
5. ✓ Filtrar por tipo
6. ✓ Cambiar estado de herramientas

¡Estás listo para usar el módulo de inventario completo!
