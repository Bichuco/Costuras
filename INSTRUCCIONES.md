# 🧶 Costuras y Bordados la Abuela Mari
### Guía completa de instalación y configuración

---

## Archivos incluidos

| Archivo | Qué es |
|---|---|
| `index.html` | La tienda: catálogo y carrito |
| `pedido.html` | Formulario de datos y envío del comprador |
| `confirmacion.html` | Resumen del pedido + instrucciones de Bizum |
| `admin.html` | Panel de administración (protegido con contraseña) |
| `tienda.css` | Estilos compartidos |
| `tienda.js` | Lógica compartida |
| `google-apps-script.gs` | Código para Google Sheets (ver instrucciones abajo) |

---

## PASO 1 — Configurar Google Sheets

Esto permite que cada pedido se guarde automáticamente en una hoja de cálculo que Mari puede consultar desde el móvil o el ordenador.

### 1.1 Crear la hoja de cálculo

1. Ve a [sheets.google.com](https://sheets.google.com) e inicia sesión con tu cuenta de Google.
2. Crea una hoja de cálculo nueva y ponle un nombre, por ejemplo: **"Pedidos Abuela Mari"**.

### 1.2 Abrir Apps Script

1. Dentro de la hoja, ve al menú: **Extensiones → Apps Script**.
2. Se abrirá el editor de código. Borra todo lo que haya en el editor.
3. Abre el archivo `google-apps-script.gs` de esta carpeta con el Bloc de notas.
4. Copia todo el contenido y pégalo en el editor de Apps Script.
5. Haz clic en el icono 💾 (guardar) o pulsa `Ctrl+S`.

### 1.3 Desplegar como aplicación web

1. Haz clic en el botón azul **"Implementar"** → **"Nueva implementación"**.
2. Haz clic en el engranaje ⚙️ junto a "Tipo" y selecciona **"Aplicación web"**.
3. Rellena así:
   - **Descripción:** Abuela Mari Tienda
   - **Ejecutar como:** Yo (tu cuenta de Google)
   - **Quién tiene acceso:** **Cualquier persona** ← importante, si no los pedidos no llegarán
4. Haz clic en **"Implementar"**.
5. La primera vez te pedirá que autorices el acceso. Acepta todos los permisos.
6. Copia la **URL de la aplicación web** que aparece. Tiene esta pinta:
   ```
   https://script.google.com/macros/s/AKfycbxXXXXXXXXXX/exec
   ```
   **Guarda bien esta URL, la necesitarás en el siguiente paso.**

---

## PASO 2 — Subir la tienda a GitHub Pages

### 2.1 Crear una cuenta en GitHub (si no tienes)

1. Ve a [github.com](https://github.com) y crea una cuenta gratuita.

### 2.2 Crear el repositorio

1. Haz clic en el botón verde **"New"** (nuevo repositorio).
2. Ponle un nombre, por ejemplo: `tienda-abuela-mari`
3. Marca la opción **"Public"** (pública).
4. Haz clic en **"Create repository"**.

### 2.3 Subir los archivos

1. Dentro del repositorio recién creado, haz clic en **"uploading an existing file"** (o "Add file → Upload files").
2. Arrastra y suelta **todos los archivos** de esta carpeta:
   - `index.html`
   - `pedido.html`
   - `confirmacion.html`
   - `admin.html`
   - `tienda.css`
   - `tienda.js`
   
   *(El archivo `.gs` no hace falta subirlo, ya está en Google.)*
3. Haz clic en **"Commit changes"** (botón verde abajo).

### 2.4 Activar GitHub Pages

1. Ve a la pestaña **"Settings"** del repositorio.
2. En el menú de la izquierda, busca **"Pages"**.
3. En "Branch" selecciona **`main`** y la carpeta **`/ (root)`**.
4. Haz clic en **"Save"**.
5. En unos minutos tendrás una URL del tipo:
   ```
   https://tunombredeusuario.github.io/tienda-abuela-mari/
   ```
   ¡Esa es la dirección de la tienda!

---

## PASO 3 — Configurar la tienda desde el panel de admin

1. Abre el panel de admin en tu navegador:
   ```
   https://tunombredeusuario.github.io/tienda-abuela-mari/admin.html
   ```
2. Introduce la contraseña por defecto: **`abuelaMari2024`**
3. Ve a **Configuración** y rellena:

| Campo | Qué poner |
|---|---|
| Nombre de la tienda | Costuras y Bordados la Abuela Mari |
| Número Bizum | El número real de teléfono |
| WhatsApp | El número con prefijo 34, sin + (ej: 34612345678) |
| Correo electrónico | El correo de Mari |
| URL del script | La URL que copiaste en el Paso 1.3 |

4. Haz clic en **"Probar conexión"** para verificar que Google Sheets funciona.
5. Haz clic en **"Guardar configuración"**.
6. Ve a **Configuración → Seguridad** y cambia la contraseña por una tuya.

> ⚠️ **Importante:** La configuración se guarda en el navegador donde la introduces. Si Mari abre el panel desde otro dispositivo, tendrá que volver a introducir la URL del script. Para evitarlo, lo más sencillo es usar siempre el mismo navegador en el mismo dispositivo para administrar la tienda.

---

## PASO 4 — Cómo funciona el día a día

### Para los compradores
1. Entran a la tienda, añaden productos al carrito.
2. Pulsan "Finalizar pedido", rellenan sus datos y eligen el envío.
3. Ven la confirmación con el número de Bizum y las instrucciones.
4. Hacen el Bizum con su nombre y el número de pedido como concepto.

### Para Mari (en el panel de admin)
1. Abre `admin.html` e introduce la contraseña.
2. En la sección **Pedidos** ve todos los pedidos con la dirección de entrega.
3. Cuando recibe el Bizum, busca el pedido y cambia el estado a **"Pago recibido"**.
4. Conforme prepara y envía el pedido, va actualizando el estado.
5. En **Productos** puede activar/desactivar artículos si se quedan sin stock.

### Estados de los pedidos
| Estado | Cuándo usarlo |
|---|---|
| 🟡 Pendiente de pago | Pedido recibido, esperando el Bizum |
| 🔵 Pago recibido | Se ha confirmado el Bizum |
| 🟣 Preparando pedido | Se está elaborando o empaquetando |
| 🩵 Enviado | Se ha mandado por correo |
| 🟢 Entregado | El cliente lo ha recibido |
| 🔴 Cancelado | Pedido cancelado por cualquier motivo |

---

## Preguntas frecuentes

**¿Necesito pagar algo?**
No. GitHub Pages, Google Sheets y Google Apps Script son todos gratuitos para este uso.

**¿Puedo añadir más productos?**
Sí, desde el panel de admin → Productos → "+ Nuevo producto".

**¿Puedo cambiar los precios?**
Sí, desde el panel de admin → Productos → botón Editar.

**¿Qué pasa si se acaba un producto?**
Desde el panel de admin activas/desactivas el toggle del producto. Los clientes verán "Agotado" y no podrán añadirlo al carrito.

**¿Los pedidos se guardan para siempre?**
Sí, en tu Google Sheets. Puedes verlos, filtrarlos y exportarlos a Excel desde allí.

**¿Puedo ver la tienda desde el móvil?**
Sí, la tienda y el panel de admin están adaptados para móvil.

---

*Hecho con ❤️ para la Abuela Mari*
