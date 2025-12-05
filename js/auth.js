document.addEventListener("DOMContentLoaded", () => {
  
  const mensajeLogin = document.getElementById("mensaje-login");
  const mensajeRegistro = document.getElementById("mensaje-registro");

  
  function guardarSesion(resultado) {
    localStorage.setItem("token", resultado.token);
    localStorage.setItem("role", resultado.role);
    localStorage.setItem("nombreCompleto", resultado.nombreCompleto);
  }

  
  document.getElementById("form-registro")?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const datos = {
      nombreCompleto: e.target.nombreCompleto.value,
      email: e.target.email.value,
      password: e.target.password.value,
      role: e.target.email.value === "admin@revent.com" ? "admin" : "cliente"
    };

    try {
      const res = await fetch("http://localhost:4000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos)
      });

      const resultado = await res.json();

      if (res.ok && resultado.token) {
        guardarSesion(resultado);

        mensajeRegistro.style.color = "green";
        mensajeRegistro.textContent = "Registro exitoso 🎉";

        
        if (resultado.role === "admin") {
          window.location.href = "dashboard.html";
        } else {
          window.location.href = "index.html";
        }
      } else {
        mensajeRegistro.style.color = "red";
        mensajeRegistro.textContent = resultado.error || "Error en el registro";
      }
    } catch (err) {
      mensajeRegistro.textContent = "Error de conexión con el servidor";
    }
  });

  // Login
  document.getElementById("form-login")?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const datos = {
      email: e.target.email.value,
      password: e.target.password.value
    };

    try {
      const res = await fetch("http://localhost:4000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos)
      });

      const resultado = await res.json();

      if (res.ok && resultado.token) {
        guardarSesion(resultado);

        mensajeLogin.style.color = "green";
        mensajeLogin.textContent = "Login exitoso ✅ Bienvenido " + resultado.nombreCompleto;

        
        if (resultado.role === "admin") {
          window.location.href = "dashboard.html";
        } else {
          window.location.href = "index.html";
        }
      } else {
        mensajeLogin.style.color = "red";
        mensajeLogin.textContent = resultado.error || "Credenciales incorrectas";
      }
    } catch (err) {
      mensajeLogin.textContent = "Error de conexión con el servidor";
    }
  });

  // Cerrar sesión
  document.getElementById("cerrar-sesion")?.addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("nombreCompleto");
    window.location.href = "index.html";
  });
});
