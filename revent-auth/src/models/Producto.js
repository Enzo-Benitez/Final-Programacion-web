import mongoose from "mongoose";

const productoSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  precio: { type: Number, required: true },
  foto: { type: String, required: true },
  categoria: { type: String, enum: ["bazar", "electronica", "blanqueria"], required: true }
}, { timestamps: true });

export default mongoose.model("Producto", productoSchema);
