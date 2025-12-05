import mongoose from "mongoose";

const pedidoSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  productos: [
    {
      id: String,
      nombre: String,
      precio: Number,
      cantidad: Number
    }
  ],
  total: Number,
  nombreCompleto: String,
  dni: String,
  domicilio: String,
  fecha: { type: Date, default: Date.now }
});

export default mongoose.model("Pedido", pedidoSchema);
