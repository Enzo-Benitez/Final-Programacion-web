const mensaje = document.getElementById("mensaje");
const contenidoAdmin = document.getElementById("contenido-admin");
const listadoProductos = document.getElementById("listado-productos");
const tablaProductos = document.getElementById("tabla-productos");

let pagina = 1;
const limite = 5; // productos por página

async function verificarUsuario() {
  const token = localStorage.getItem("token");
  if (!token) {
    mensaje.style.color = "red";
    mensaje.textContent = "No has iniciado sesión. Redirigiendo...";
    setTimeout(() => window.location.href = "index.html", 2000);
    return;
  }

  try {
    const res = await fetch("http://localhost:4000/api/auth/me", {
      headers: { "Authorization": "Bearer " + token }
    });

    const usuario = await res.json();

    if (res.ok) {
      mensaje.style.color = "green";
      mensaje.textContent = "Bienvenido " + (usuario.nombreCompleto || "Usuario");

      if (usuario.role === "admin") {
        contenidoAdmin.style.display = "block";
        cargarProductosAdmin(); // mostrar listado
      }
    } else {
      mensaje.style.color = "red";
      mensaje.textContent = usuario.error || "Token inválido";
      setTimeout(() => window.location.href = "index.html", 2000);
    }
  } catch (err) {
    mensaje.textContent = "Error de conexión con el servidor";
  }
}

verificarUsuario();

// Crear producto (con subida de imagen)
document.getElementById("form-crear-producto")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const token = localStorage.getItem("token");
  const formData = new FormData(e.target);

  try {
    const res = await fetch("http://localhost:4000/api/productos", {
      method: "POST",
      headers: { "Authorization": "Bearer " + token },
      body: formData
    });

    const resultado = await res.json();

    if (res.ok) {
      mensaje.style.color = "green";
      mensaje.textContent = "Producto creado correctamente ✅";
      e.target.reset();
      pagina = 1; // volver a la primera página al crear
      cargarProductosAdmin();
    } else {
      mensaje.style.color = "red";
      mensaje.textContent = resultado.error || "Error al crear producto";
    }
  } catch (err) {
    mensaje.textContent = "Error de conexión con el servidor";
  }
});

// Actualizar producto (con subida de imagen opcional)
document.getElementById("form-actualizar-producto")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const token = localStorage.getItem("token");
  const id = e.target.elements.id.value;
  const formData = new FormData(e.target);

  try {
    const res = await fetch(`http://localhost:4000/api/productos/${id}`, {
      method: "PUT",
      headers: { "Authorization": "Bearer " + token },
      body: formData
    });

    const resultado = await res.json();

    if (res.ok) {
      mensaje.style.color = "green";
      mensaje.textContent = "Producto actualizado correctamente ✅";
      e.target.reset();
      cargarProductosAdmin();
    } else {
      mensaje.style.color = "red";
      mensaje.textContent = resultado.error || "Error al actualizar producto";
    }
  } catch (err) {
    mensaje.textContent = "Error de conexión con el servidor";
  }
});

// Eliminar producto
document.getElementById("form-eliminar-producto")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const token = localStorage.getItem("token");
  const id = e.target.elements.id.value;

  try {
    const res = await fetch(`http://localhost:4000/api/productos/${id}`, {
      method: "DELETE",
      headers: { "Authorization": "Bearer " + token }
    });

    const resultado = await res.json();

    if (res.ok) {
      mensaje.style.color = "green";
      mensaje.textContent = "Producto eliminado correctamente 🗑️";
      e.target.reset();
      // Si la página quedó vacía después de borrar, retroceder una página
      await ajustarPaginaSiVacia();
      cargarProductosAdmin();
    } else {
      mensaje.style.color = "red";
      mensaje.textContent = resultado.error || "Error al eliminar producto";
    }
  } catch (err) {
    mensaje.textContent = "Error de conexión con el servidor";
  }
});

// Buscador y paginación
document.getElementById("buscador")?.addEventListener("input", () => {
  pagina = 1;
  cargarProductosAdmin();
});

document.getElementById("prev")?.addEventListener("click", () => {
  if (pagina > 1) {
    pagina--;
    cargarProductosAdmin();
  }
});

document.getElementById("next")?.addEventListener("click", () => {
  pagina++;
  cargarProductosAdmin();
});

// Listar productos con búsqueda y paginación + acciones
async function cargarProductosAdmin() {
  const token = localStorage.getItem("token");
  const filtro = document.getElementById("buscador")?.value || "";

  try {
    const res = await fetch(`http://localhost:4000/api/productos?pagina=${pagina}&limite=${limite}&filtro=${encodeURIComponent(filtro)}`, {
      headers: { "Authorization": "Bearer " + token }
    });

    const data = await res.json();

    if (res.ok) {
      const productos = data.productos || data; // soporte por si el backend aún no devuelve {productos, total}
      const total = data.total ?? productos.length;

      listadoProductos.style.display = "block";
      tablaProductos.innerHTML = productos.map(p => `
        <tr>
          <td>${p._id}</td>
          <td>${escapeHtml(p.nombre)}</td>
          <td>$${p.precio}</td>
          <td>
                ${p.foto? `<img src="http://localhost:4000${escapeHtml(p.foto)}" alt="${escapeHtml(p.nombre)}" style="width:60px; height:auto;">`: "Sin imagen"}
          </td>

          <td>${escapeHtml(p.categoria)}</td>
          <td>
            <button type="button" onclick="editarProducto('${p._id}', '${escapeHtml(p.nombre)}', ${p.precio}, '${escapeHtml(p.foto)}', '${escapeHtml(p.categoria)}')">Editar</button>
            <button type="button" onclick="eliminarProductoDirect('${p._id}')">Eliminar</button>
          </td>
        </tr>
      `).join("");

      actualizarControlesPaginacion(total, productos.length);
    } else {
      mensaje.style.color = "red";
      mensaje.textContent = data.error || "Error al obtener productos";
    }
  } catch (err) {
    mensaje.textContent = "Error de conexión con el servidor";
  }
}

// Actualiza UI de paginación
function actualizarControlesPaginacion(total, cantidadPagina) {
  const spanPagina = document.getElementById("pagina-actual");
  const prevBtn = document.getElementById("prev");
  const nextBtn = document.getElementById("next");

  spanPagina.textContent = String(pagina);

  // Deshabilitar prev si estamos en la primera página
  prevBtn.disabled = pagina <= 1;

  // Si el backend entrega total, podemos calcular si hay siguiente página.
  // Si no, usar heurística: si la cantidad devuelta es menor al límite, no hay siguiente.
  const hayMas = typeof total === "number"
    ? pagina * limite < total
    : cantidadPagina === limite;

  nextBtn.disabled = !hayMas;
}

// Si la página actual queda vacía tras eliminar, retroceder una
async function ajustarPaginaSiVacia() {
  const token = localStorage.getItem("token");
  const filtro = document.getElementById("buscador")?.value || "";
  const res = await fetch(`http://localhost:4000/api/productos?pagina=${pagina}&limite=${limite}&filtro=${encodeURIComponent(filtro)}`, {
    headers: { "Authorization": "Bearer " + token }
  });
  const data = await res.json();
  const productos = data.productos || data;
  if (Array.isArray(productos) && productos.length === 0 && pagina > 1) {
    pagina--;
  }
}

// Rellenar el formulario de actualización con datos del producto
function editarProducto(id, nombre, precio, foto, categoria) {
  const form = document.getElementById("form-actualizar-producto");
  form.elements.id.value = id;
  form.elements.nombre.value = nombre;
  form.elements.precio.value = precio;
  // Para foto por archivo no se puede setear programáticamente el input file por seguridad del navegador.
  // Mostramos info al usuario:
  mensaje.style.color = "blue";
  mensaje.textContent = `Editando producto: ${nombre}. Si querés cambiar la imagen, seleccioná un archivo.`;

  // Si también querés actualizar la categoría desde el form de actualización,
  // agregá un <select name="categoria"> en el HTML y descomentá esta línea:
  // form.elements.categoria && (form.elements.categoria.value = categoria);
}

// Eliminar producto directamente desde la tabla con confirmación
async function eliminarProductoDirect(id) {
  const token = localStorage.getItem("token");
  const confirmar = confirm("¿Seguro que quieres eliminar este producto?");
  if (!confirmar) return;

  try {
    const res = await fetch(`http://localhost:4000/api/productos/${id}`, {
      method: "DELETE",
      headers: { "Authorization": "Bearer " + token }
    });

    const resultado = await res.json();

    if (res.ok) {
      mensaje.style.color = "green";
      mensaje.textContent = "Producto eliminado correctamente 🗑️";
      await ajustarPaginaSiVacia();
      cargarProductosAdmin();
    } else {
      mensaje.style.color = "red";
      mensaje.textContent = resultado.error || "Error al eliminar producto";
    }
  } catch (err) {
    mensaje.textContent = "Error de conexión con el servidor";
  }
}

// Utilidad para evitar romper HTML al inyectar strings
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Exponer funciones usadas por onclick en la tabla
window.editarProducto = editarProducto;
window.eliminarProductoDirect = eliminarProductoDirect;
