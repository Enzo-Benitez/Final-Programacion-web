import express from "express";
import Pedido from "../models/Pedido.js";
import User from "../models/User.js";
import verificarToken from "../middleware/verificarToken.js";

const router = express.Router();

// Crear pedido (usuario logueado)
router.post("/comprar", verificarToken, async (req, res) => {
  try {
    const { productos, total, nombreCompleto, dni, domicilio } = req.body;

    const usuario = await User.findById(req.usuario.id);
    if (!usuario) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    const pedido = new Pedido({
      usuario: usuario._id,
      productos,
      total,
      nombreCompleto,
      dni,
      domicilio,
      fecha: new Date()
    });

    await pedido.save();

    res.json({ mensaje: "Pedido recibido correctamente ✅", pedido });
  } catch (err) {
    res.status(500).json({ error: "Error al procesar pedido" });
  }
});

export default router;
