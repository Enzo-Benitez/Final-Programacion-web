// === Utilidades para manejar el carrito en localStorage ===
function obtenerCarrito() {
    return JSON.parse(localStorage.getItem("carrito")) || [];
  }
  
  function guardarCarrito(carrito) {
    localStorage.setItem("carrito", JSON.stringify(carrito));
  }
  
  // === Agregar producto al carrito ===
  function agregarAlCarrito(id, nombre, precio) {
    let carrito = obtenerCarrito();
    const producto = carrito.find(p => p.id === id);
  
    if (producto) {
      producto.cantidad++;
    } else {
      carrito.push({ id, nombre, precio: Number(precio), cantidad: 1 });
    }
  
    guardarCarrito(carrito);
    renderCarrito();
  }
  
  // === Renderizar carrito en la página ===
  function renderCarrito() {
    const carrito = obtenerCarrito();
    const contenedor = document.getElementById("carrito");
  
    if (!contenedor) return;
  
    if (carrito.length === 0) {
      contenedor.innerHTML = "<p>Tu carrito está vacío 🛒</p>";
      return;
    }
  
    const total = carrito.reduce((acc, p) => acc + p.precio * p.cantidad, 0);
  
    contenedor.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>Producto</th>
            <th>Cantidad</th>
            <th>Precio</th>
            <th>Subtotal</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          ${carrito.map(p => `
            <tr>
              <td>${p.nombre}</td>
              <td>${p.cantidad}</td>
              <td>$${p.precio}</td>
              <td>$${p.precio * p.cantidad}</td>
              <td>
                <button onclick="sumar('${p.id}')">+</button>
                <button onclick="restar('${p.id}')">-</button>
                <button onclick="quitar('${p.id}')">Quitar</button>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
      <h3>Total: $${total}</h3>
      <button onclick="mostrarFormularioCompra()">Comprar</button>
    `;
  }
  
  // === Acciones sobre productos del carrito ===
  function sumar(id) {
    let carrito = obtenerCarrito();
    const producto = carrito.find(p => p.id === id);
    if (producto) producto.cantidad++;
    guardarCarrito(carrito);
    renderCarrito();
  }
  
  function restar(id) {
    let carrito = obtenerCarrito();
    const producto = carrito.find(p => p.id === id);
    if (producto && producto.cantidad > 1) producto.cantidad--;
    guardarCarrito(carrito);
    renderCarrito();
  }
  
  function quitar(id) {
    let carrito = obtenerCarrito().filter(p => p.id !== id);
    guardarCarrito(carrito);
    renderCarrito();
  }
  
  // === Mostrar formulario de compra ===
  function mostrarFormularioCompra() {
    const contenedor = document.getElementById("carrito");
    contenedor.innerHTML += `
      <h3>Datos del cliente</h3>
      <form id="form-compra">
        <input type="text" name="nombreCompleto" placeholder="Nombre completo" required>
        <input type="text" name="dni" placeholder="DNI" required>
        <input type="text" name="domicilio" placeholder="Domicilio" required>
        <button type="submit">Confirmar compra</button>
      </form>
    `;
  
    document.getElementById("form-compra").addEventListener("submit", enviarPedido);
  }
  
  // === Enviar pedido al backend ===
  async function enviarPedido(e) {
    e.preventDefault();
    const carrito = obtenerCarrito();
    const total = carrito.reduce((acc, p) => acc + p.precio * p.cantidad, 0);
  
    const datos = {
      productos: carrito,
      total,
      nombreCompleto: e.target.nombreCompleto.value,
      dni: e.target.dni.value,
      domicilio: e.target.domicilio.value
    };
  
    const token = localStorage.getItem("token");
  
    try {
      const res = await fetch("http://localhost:4000/api/pedidos/comprar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token
        },
        body: JSON.stringify(datos)
      });
  
      const resultado = await res.json();
      alert(resultado.mensaje || "Pedido enviado correctamente ✅");
      localStorage.removeItem("carrito");
      renderCarrito();
    } catch (err) {
      alert("Error al enviar pedido ❌");
    }
  }
  
  // === Inicializar renderizado al cargar la página ===
  document.addEventListener("DOMContentLoaded", renderCarrito);
  