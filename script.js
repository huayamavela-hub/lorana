document.addEventListener("click", function (evento) {
  const menus = document.querySelectorAll("details");

  menus.forEach(function (menu) {
    if (menu.hasAttribute("open") && !menu.contains(evento.target)) {
      menu.removeAttribute("open");
    }
  });
});

const TELEFONO_WHATSAPP = "593990715380";
const COSTO_ENVIO_DOMICILIO = 2.50;

let carrito = JSON.parse(localStorage.getItem("carritoLorana")) || [];

function guardarCarrito() {
  localStorage.setItem("carritoLorana", JSON.stringify(carrito));
}

function agregarAlCarrito(nombre, precio) {
  const existente = carrito.find((item) => item.nombre === nombre);
  if (existente) {
    existente.cantidad += 1;
  } else {
    carrito.push({ nombre, precio, cantidad: 1 });
  }
  guardarCarrito();
  renderizarCarrito();
}

function cambiarCantidad(index, delta) {
  if (!carrito[index]) return;
  carrito[index].cantidad += delta;
  if (carrito[index].cantidad <= 0) {
    carrito.splice(index, 1);
  }
  guardarCarrito();
  renderizarCarrito();
}

function quitarProducto(index) {
  carrito.splice(index, 1);
  guardarCarrito();
  renderizarCarrito();
}

function vaciarCarrito() {
  carrito = [];
  guardarCarrito();
  renderizarCarrito();
}

function obtenerTipoEnvio() {
  const seleccionado = document.querySelector('input[name="tipoEnvio"]:checked');
  return seleccionado ? seleccionado.value : "sin";
}

function renderizarCarrito() {
  const contenedor = document.getElementById("lista-carrito");
  const subtotalEl = document.getElementById("subtotal-texto");
  const envioEl = document.getElementById("envio-texto");
  const totalEl = document.getElementById("total-texto");

  const contadorEl = document.getElementById("contador-carrito");
  const totalUnidades = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  if (contadorEl) {
    contadorEl.textContent = totalUnidades;
  }

  if (!contenedor || !subtotalEl || !envioEl || !totalEl) return;

  if (carrito.length === 0) {
    contenedor.innerHTML = '<p class="carrito-vacio">Tu carrito está vacío. Agrega productos para armar tu pedido.</p>';
    subtotalEl.textContent = "$0.00";
    envioEl.textContent = "$0.00";
    totalEl.textContent = "$0.00";
    return;
  }

  let subtotal = 0;
  contenedor.innerHTML = carrito
    .map((item, index) => {
      const importe = item.precio * item.cantidad;
      subtotal += importe;
      return `
        <div class="item-carrito">
          <div class="item-info">
            <strong>${item.nombre}</strong>
            <span>$${item.precio.toFixed(2)} c/u — Subtotal: $${importe.toFixed(2)}</span>
          </div>
          <div class="item-controles">
            <button type="button" onclick="cambiarCantidad(${index}, -1)">-</button>
            <span>${item.cantidad}</span>
            <button type="button" onclick="cambiarCantidad(${index}, 1)">+</button>
            <button type="button" class="btn-quitar" onclick="quitarProducto(${index})">&times;</button>
          </div>
        </div>
      `;
    })
    .join("");

  const conEnvio = obtenerTipoEnvio() === "con";
  const envio = conEnvio ? COSTO_ENVIO_DOMICILIO : 0;
  const total = subtotal + envio;

  subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  envioEl.textContent = `$${envio.toFixed(2)}`;
  totalEl.textContent = `$${total.toFixed(2)}`;
}

function enviarPedidoWhatsApp() {
  if (carrito.length === 0) {
    alert("Primero agrega al menos un producto al carrito.");
    return;
  }

  let subtotal = 0;
  const lineas = carrito.map((item) => {
    const importe = item.precio * item.cantidad;
    subtotal += importe;
    return `• ${item.cantidad} x ${item.nombre} ($${importe.toFixed(2)})`;
  });

  const conEnvio = obtenerTipoEnvio() === "con";
  const envio = conEnvio ? COSTO_ENVIO_DOMICILIO : 0;
  const total = subtotal + envio;
  const detalleEnvio = conEnvio
    ? `Con envío a domicilio (+$${envio.toFixed(2)})`
    : "Sin envío a domicilio ($0.00)";

  const mensaje = [
    "Hola Lorana, quiero hacer este pedido:",
    ...lineas,
    `Subtotal: $${subtotal.toFixed(2)}`,
    `Envío: ${detalleEnvio}`,
    `Total a pagar: $${total.toFixed(2)}`
  ].join("\n");

  const url = `https://wa.me/${TELEFONO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
  window.open(url, "_blank");
}

function alternarCarrito() {
  const panel = document.getElementById("panel-carrito");
  if (!panel) return;
  panel.classList.toggle("desplegable-oculto");
}

document.addEventListener("DOMContentLoaded", function () {
  carrito = JSON.parse(localStorage.getItem("carritoLorana")) || [];
  renderizarCarrito();
});

document.addEventListener("click", function (evento) {
  const panel = document.getElementById("panel-carrito");
  const botonFlotante = document.querySelector(".btn-carrito-flotante");

  if (!panel || panel.classList.contains("desplegable-oculto")) return;
  if (!document.contains(evento.target)) return;

  const clicDentroDelPanel = panel.contains(evento.target);
  const clicEnElBoton = botonFlotante && botonFlotante.contains(evento.target);
  const clicEnControlesItem = evento.target.closest(".item-controles");

  if (!clicDentroDelPanel && !clicEnElBoton && !clicEnControlesItem) {
    panel.classList.add("desplegable-oculto");
  }
});