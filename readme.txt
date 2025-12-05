Sistema de Gestión de Pedidos

Aplicación web fullstack para la gestión de pedidos en línea.  
Incluye autenticación de usuarios con roles (admin/cliente), dashboard administrativo con CRUD, carrito de compras dinámico y generación de PDFs con los datos completos del cliente.

##Características
- Autenticación segura con JWT y bcrypt
- Dashboard administrativo con CRUD
- Carrito dinámico con cálculo de totales
- Generación de PDFs con PDFKit
- Subida de imágenes con Multer
- Modelado de datos con Mongoose

##Tecnologías
- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express
- **Base de datos:** MongoDB
- **Autenticación:** JWT, bcrypt
- **Documentos:** PDFKit
- **Otros:** Multer, Mongoose

##Instalación
```bash
git clone https://github.com/usuario/proyecto.git
cd proyecto
npm install

configuración .env
PORT=3000
MONGO_URI=tu_conexion
JWT_SECRET=tu_secretoç

para iniciar el servidor:
npm start
# o
npm run dev


funcionamiento:
Dashboard administrativo
CRUD de productos: El administrador puede crear, leer, actualizar y eliminar productos.

Búsqueda y paginación: Se implementa para manejar grandes volúmenes de datos.

Subida de imágenes: Con Multer, los productos pueden tener fotos asociadas.

Carrito de compras
Dinámico: Los clientes agregan productos, modifican cantidades y eliminan ítems.

Cálculo automático: Se actualiza el total en tiempo real.

Persistencia: Los datos del carrito se guardan en la sesión o base de datos según el flujo.

Generación de PDFs
PDFKit: Se genera un documento con los datos completos del pedido.

Datos del cliente: Se extraen directamente de la base de datos, no solo del localStorage.

Formato profesional: Incluye productos, cantidades, precios y datos del cliente.

el pdf se envia por correo al destinatario asignado en el código mas precisamente en el archivo auth.routes.js utilizando una contraseña de aplicación

para cambiar el destinatario y el remitente modificar este bloque:

const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: "benitezenzo27@gmail.com", <- este es el correo asignado para enviar el pdf 
          pass: "cpji dxep dgrt vbhe" <- esta seria la contraseña de aplicación generada por google      
        }
      });

      let total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

      await transporter.sendMail({
        from: "Revent Mayorista <benitezenzo27@gmail.com>",
        to: "benitezenzodavid2004@gmail.com", <- este seria el correo asignado para recibir el pdf.

Base de datos (MongoDB + Mongoose)
Modelado de datos: Cada colección (usuarios, productos, pedidos) tiene su esquema definido en /models.

Validaciones: Se aplican reglas de negocio directamente en los modelos.

Consultas optimizadas: Se usan filtros y proyecciones para mejorar rendimiento.

Backend (Node.js + Express)
Rutas: Definidas en /routes, conectan las peticiones HTTP con los controladores.

Controladores: En /controllers, contienen la lógica de negocio (ej. crear pedido, validar login).

Middlewares: En /middlewares, se manejan validaciones, seguridad y control de acceso.

Frontend (HTML, CSS, JS)
Plantillas EJS: Renderizan vistas dinámicas con datos del backend.

JavaScript: Maneja la interacción del carrito y validaciones en cliente.

CSS: Define el estilo visual y la experiencia de usuario.
