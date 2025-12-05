import { Router } from "express";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import verificarToken from "../middleware/verificarToken.js";
import nodemailer from "nodemailer";
import PDFDocument from "pdfkit";

const router = Router();


router.post("/register", async (req, res) => {
  const { email, password, nombreCompleto } = req.body;

  try {
    if (!email || !password || !nombreCompleto) {
      return res.status(400).json({ error: "Faltan campos obligatorios" });
    }

    const existe = await User.findOne({ email });
    if (existe) {
      return res.status(400).json({ error: "El correo ya está registrado" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const nuevoUsuario = new User({
      email,
      password: hashedPassword,
      nombreCompleto,
      role: "cliente"
    });

    await nuevoUsuario.save();

    const token = jwt.sign(
      { id: nuevoUsuario._id, role: nuevoUsuario.role },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    res.status(201).json({
      mensaje: "Usuario registrado correctamente",
      token,
      nombreCompleto: nuevoUsuario.nombreCompleto,
      role: nuevoUsuario.role
    });
  } catch (err) {
    console.error("Error en registro:", err);
    res.status(500).json({ error: "Error en el servidor" });
  }
});


router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const usuario = await User.findOne({ email });
    if (!usuario) {
      return res.status(404).json({ error: "Correo no registrado" });
    }

    const passwordValida = await bcrypt.compare(password, usuario.password);
    if (!passwordValida) {
      return res.status(401).json({ error: "Contraseña incorrecta" });
    }

    const token = jwt.sign(
      { id: usuario._id, role: usuario.role },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    res.json({
      token,
      nombreCompleto: usuario.nombreCompleto,
      role: usuario.role
    });
  } catch (err) {
    console.error("Error en login:", err);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// Obtener datos del usuario autenticado
router.get("/me", verificarToken, async (req, res) => {
  try {
    const usuario = await User.findById(req.usuario.id).select("-password");
    if (!usuario) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    res.json(usuario);
  } catch (err) {
    console.error("Error al obtener datos:", err);
    res.status(500).json({ error: "Error al obtener datos del usuario" });
  }
});

// Actualizar datos del usuario autenticado (solo campos enviados)
router.put("/me", verificarToken, async (req, res) => {
  try {
    const actualizaciones = {};
    ["nombreCompleto", "email", "codigoPostal", "direccion", "documento", "telefono"].forEach(campo => {
      if (req.body[campo]) actualizaciones[campo] = req.body[campo];
    });

    if (actualizaciones.email) {
      const existe = await User.findOne({ email: actualizaciones.email, _id: { $ne: req.usuario.id } });
      if (existe) {
        return res.status(400).json({ error: "El correo ya está en uso por otro usuario" });
      }
    }

    const usuario = await User.findByIdAndUpdate(
      req.usuario.id,
      actualizaciones,
      { new: true }
    ).select("-password");

    if (!usuario) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    res.json(usuario);
  } catch (err) {
    console.error("Error al actualizar datos:", err);
    res.status(500).json({ error: "Error al actualizar datos del usuario" });
  }
});

// Endpoint para realizar pedido y enviar PDF por mail
router.post("/pedido", verificarToken, async (req, res) => {
  try {
    const usuario = await User.findById(req.usuario.id).select("-password");
    if (!usuario) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    const { carrito } = req.body;
    if (!carrito || carrito.length === 0) {
      return res.status(400).json({ error: "El carrito está vacío" });
    }

    const doc = new PDFDocument();
    let buffers = [];
    doc.on("data", buffers.push.bind(buffers));

    doc.on("end", async () => {
      const pdfData = Buffer.concat(buffers);

      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: "benitezenzo27@gmail.com", 
          pass: "cpji dxep dgrt vbhe"      
        }
      });

      let total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

      await transporter.sendMail({
        from: "Revent Mayorista <benitezenzo27@gmail.com>",
        to: "benitezenzodavid2004@gmail.com",
        subject: "Nuevo pedido de " + usuario.nombreCompleto,
        text: `El cliente ${usuario.nombreCompleto} (${usuario.email || "No disponible"}) realizó un pedido.`,
        attachments: [
          {
            filename: "pedido.pdf",
            content: pdfData
          }
        ]
      });

      res.json({ mensaje: "Pedido realizado con éxito y enviado por correo" });
    });

    // Contenido del PDF
    doc.fontSize(16).text("Pedido - Revent Mayorista", { align: "center" });
    doc.moveDown();

    carrito.forEach(item => {
      doc.text(`${item.nombre} - Cantidad: ${item.cantidad} - Precio: $${item.precio} - Total: $${item.precio * item.cantidad}`);
    });

    doc.moveDown();
    doc.text("Total a pagar: $" + carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0));
    doc.moveDown();

    //  Datos completos del cliente desde la BD
    doc.text("Cliente: " + usuario.nombreCompleto);
    doc.text("Email: " + (usuario.email || "No disponible"));
    doc.text("Telefono: " + (usuario.telefono || "No disponible"));
    doc.text("Direccion: " + (usuario.direccion || "No disponible"));
    doc.text("Codigo Postal: " + (usuario.codigoPostal || "No disponible"));
    doc.text("Documento: " + (usuario.documento || "No disponible"));
    
    doc.moveDown();

    doc.end();

  } catch (err) {
    console.error("Error al procesar pedido:", err);
    res.status(500).json({ error: "Error en el servidor al procesar pedido" });
  }
});

export default router;
