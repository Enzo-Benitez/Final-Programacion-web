import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const verificarAdmin = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Token requerido" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const usuario = await User.findById(decoded.id);

    if (!usuario || usuario.role !== "admin") {
      return res.status(403).json({ error: "Acceso denegado" });
    }

    req.usuario = usuario;
    next();
  } catch (err) {
    res.status(401).json({ error: "Token inválido" });
  }
};
