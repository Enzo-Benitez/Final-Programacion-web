import express from "express";
import Producto from "../models/Producto.js";
import { verificarAdmin } from "../middleware/verificarAdmin.js";
import multer from "multer";
import path from "path";

const router = express.Router();

// Configuración de Multer para subir imágenes
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // carpeta donde se guardan las imágenes
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Listar productos con búsqueda y paginación
router.get("/", async (req, res) => {
  try {
    const { pagina = 1, limite = 5, filtro = "", categoria } = req.query;
    const query = {};

    if (categoria) query.categoria = categoria;
    if (filtro) {
      query.$or = [
        { nombre: { $regex: filtro, $options: "i" } },
        { categoria: { $regex: filtro, $options: "i" } }
      ];
    }

    const skip = (pagina - 1) * limite;
    const productos = await Producto.find(query).skip(skip).limit(Number(limite));
    const total = await Producto.countDocuments(query);

    res.json({ productos, total });
  } catch (err) {
    res.status(500).json({ error: "Error al obtener productos" });
  }
});

// Crear producto (solo admin) con imagen
router.post("/", verificarAdmin, upload.single("foto"), async (req, res) => {
  try {
    const { nombre, precio, categoria } = req.body;
    const foto = req.file ? `/uploads/${req.file.filename}` : null;

    const nuevo = new Producto({ nombre, precio, categoria, foto });
    await nuevo.save();
    res.status(201).json(nuevo);
  } catch (err) {
    res.status(500).json({ error: "Error al crear producto" });
  }
});

// Actualizar producto (solo admin) con imagen opcional
router.put("/:id", verificarAdmin, upload.single("foto"), async (req, res) => {
  try {
    const { nombre, precio, categoria } = req.body;
    const datos = { nombre, precio, categoria };

    if (req.file) {
      datos.foto = `/uploads/${req.file.filename}`;
    }

    const actualizado = await Producto.findByIdAndUpdate(req.params.id, datos, { new: true });
    res.json(actualizado);
  } catch (err) {
    res.status(500).json({ error: "Error al actualizar producto" });
  }
});

// Eliminar producto (solo admin)
router.delete("/:id", verificarAdmin, async (req, res) => {
  try {
    await Producto.findByIdAndDelete(req.params.id);
    res.json({ mensaje: "Producto eliminado" });
  } catch (err) {
    res.status(500).json({ error: "Error al eliminar producto" });
  }
});

export default router;
