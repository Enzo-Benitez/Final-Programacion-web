import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { connectDB } from "./src/db.js";
import authRoutes from "./src/routes/auth.routes.js";
import productosRoutes from "./src/routes/productos.routes.js";
import pedidoRoutes from "./src/routes/pedido.routes.js";
import User from "./src/models/User.js";
import bcrypt from "bcryptjs";

dotenv.config();
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Servir archivos estáticos desde /uploads
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Conexión a la base de datos
await connectDB();

// Crear admin por defecto si no existe
async function crearAdminPorDefecto() {
  try {
    const existeAdmin = await User.findOne({ email: "admin@revent.com" });
    if (!existeAdmin) {
      const hashedPassword = await bcrypt.hash("Admin45391067", 10);
      const admin = new User({
        email: "admin@revent.com",
        password: hashedPassword,
        role: "admin",
        nombreCompleto: "Administrador por defecto"
      });
      await admin.save();
      console.log("✅ Admin por defecto creado");
    } else {
      console.log("ℹ️ Admin por defecto ya existe");
    }
  } catch (err) {
    console.error("Error al crear admin por defecto:", err);
  }
}
await crearAdminPorDefecto();

// Rutas
app.use("/api/auth", authRoutes);
app.use("/api/productos", productosRoutes);
app.use("/api/pedidos", pedidoRoutes);

// Endpoint de salud
app.get("/api/health", (req, res) => res.json({ ok: true }));

// Inicio del servidor
const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API corriendo en puerto ${port}`));
