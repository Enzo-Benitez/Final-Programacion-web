import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  nombreCompleto: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["admin", "cliente"], default: "cliente" },
  fechaRegistro: { type: Date, default: Date.now },
  codigoPostal: { type: String },
  direccion: { type: String },
  documento: { type: String },
  telefono: { type: String }
});

export default mongoose.model("User", userSchema);
