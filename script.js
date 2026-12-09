
/* ======================================
   CONFIGURACIÓN DE PRODUCTOS Y PRECIOS
====================================== */

const WHATSAPP_NUMBER = "5491100000000";

const productos = [
    {
        id: "medialunas",
        nombre: "Medialunas",
        presentacion: "Media docena",
        precio: 2500
    },
    {
        id: "masaMadre",
        nombre: "Pan de masa madre",
        presentacion: "Por kilo",
        precio: 3800
    },
    {
        id: "rolls",
        nombre: "Rolls de canela",
        presentacion: "4 unidades",
        precio: 3000
    }
];


/* ======================================
   ELEMENTOS DE LA PÁGINA
====================================== */

const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");
const whatsappButton = document.getElementById("whatsapp-button");
const clearButton = document.getElementById("clear-cart");
const priceList = document.getElementById("priceList");


/* ======================================
   FORMATO DE PRECIOS ARGENTINOS
====================================== */

function formatoPrecio(valor) {
    return new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0
    }).format(valor);
}


/* ======================================
   MOSTRAR PRECIOS EN LAS TARJETAS
====================================== */

function cargarPreciosTarjetas() {
    productos.forEach(producto => {
        const elemento = document.querySelector(
            `[data-price="${producto.id}"]`
        );

        if (elemento) {
            elemento.textContent =
                formatoPrecio(producto.precio) +
                " · " +
                producto.presentacion;
        }
    });
}


/* ======================================
   GENERAR LISTA DE PRECIOS
====================================== */

function cargarListaPrecios() {
    priceList.replaceChildren();

    productos.forEach(producto => {
        const fila = document.createElement("div");
        fila.className = "price-row";

        const nombre = document.createElement("span");
        nombre.className = "price-name";
        nombre.textContent =
            `${producto.nombre} (${producto.presentacion})`;

        const acciones = document.createElement("div");
        acciones.className = "price-actions";

        const precio = document.createElement("span");
        precio.className = "price-value";
        precio.textContent = formatoPrecio(producto.precio);

        const boton = document.createElement("button");
        boton.className = "price-add-button";
        boton.textContent = "Agregar";
        boton.dataset.add = producto.id;

        acciones.append(precio, boton);
        fila.append(nombre, acciones);
        priceList.appendChild(fila);
    });
}


/* ======================================
   RECUPERAR CARRITO GUARDADO
====================================== */

let carrito = [];

try {
    const guardado = JSON.parse(
        localStorage.getItem("migaYMielCarrito")
    );

    if (Array.isArray(guardado)) {
        carrito = guardado.filter(item =>
            productos.some(producto => producto.id === item.id) &&
            Number.isInteger(item.cantidad) &&
            item.cantidad > 0
        );
    }
} catch (error) {
    carrito = [];
}


/* ======================================
   GUARDAR CARRITO
====================================== */

function guardarCarrito() {
    try {
        localStorage.setItem(
            "migaYMielCarrito",
            JSON.stringify(carrito)
        );
    } catch (error) {
        console.warn("No se pudo guardar el carrito.", error);
    }
}


/* ======================================
   AGREGAR PRODUCTOS
====================================== */

function agregarAlCarrito(id) {
    const producto = productos.find(item => item.id === id);

    if (!producto) return;

    const existente = carrito.find(item => item.id === id);

    if (existente) {
        existente.cantidad++;
    } else {
        carrito.push({
            id: id,
            cantidad: 1
        });
    }

    guardarCarrito();
    actualizarCarrito();
}


/* ======================================
   CAMBIAR CANTIDADES
====================================== */

function cambiarCantidad(id, cambio) {
    const item = carrito.find(item => item.id === id);

    if (!item) return;

    item.cantidad += cambio;

    if (item.cantidad <= 0) {
        carrito = carrito.filter(item => item.id !== id);
    }

    guardarCarrito();
    actualizarCarrito();
}


/* ======================================
   ELIMINAR PRODUCTOS
====================================== */

function eliminarProducto(id) {
    carrito = carrito.filter(item => item.id !== id);

    guardarCarrito();
    actualizarCarrito();
}


/* ======================================
   VACIAR CARRITO
====================================== */

function vaciarCarrito() {
    carrito = [];

    guardarCarrito();
    actualizarCarrito();
}


/* ======================================
   CALCULAR TOTAL
====================================== */

function calcularTotal() {
    return carrito.reduce((total, item) => {
        const producto = productos.find(
            producto => producto.id === item.id
        );

        if (!producto) return total;

        return total + producto.precio * item.cantidad;
    }, 0);
}


/* ======================================
   ACTUALIZAR CARRITO EN PANTALLA
====================================== */

function actualizarCarrito() {
    cartItems.replaceChildren();

    const cantidadTotal = carrito.reduce(
        (total, item) => total + item.cantidad,
        0
    );

    cartCount.textContent = cantidadTotal;
    cartTotal.textContent = formatoPrecio(calcularTotal());

    whatsappButton.disabled = carrito.length === 0;
    clearButton.disabled = carrito.length === 0;

    if (carrito.length === 0) {
        const mensaje = document.createElement("p");
        mensaje.className = "empty-cart";
        mensaje.textContent =
            "Tu carrito está vacío. ¡Elegí algo rico!";

        cartItems.appendChild(mensaje);
        return;
    }

    carrito.forEach(item => {
        const producto = productos.find(
            producto => producto.id === item.id
        );

        if (!producto) return;

        const fila = document.createElement("div");
        fila.className = "cart-item";

        const informacion = document.createElement("div");

        const nombre = document.createElement("div");
        nombre.className = "cart-item-name";
        nombre.textContent = producto.nombre;

        const detalle = document.createElement("span");
        detalle.className = "cart-item-detail";
        detalle.textContent =
            `${producto.presentacion} · ${formatoPrecio(producto.precio)} c/u`;

        informacion.append(nombre, detalle);

        const controles = document.createElement("div");
        controles.className = "quantity-controls";

        const restar = document.createElement("button");
        restar.type = "button";
        restar.textContent = "−";
        restar.addEventListener("click", () => {
            cambiarCantidad(item.id, -1);
        });

        const cantidad = document.createElement("span");
        cantidad.className = "quantity-number";
        cantidad.textContent = item.cantidad;

        const sumar = document.createElement("button");
        sumar.type = "button";
        sumar.textContent = "+";
        sumar.addEventListener("click", () => {
            cambiarCantidad(item.id, 1);
        });

        controles.append(restar, cantidad, sumar);

        const acciones = document.createElement("div");
        acciones.className = "cart-item-actions";

        const subtotal = document.createElement("strong");
        subtotal.className = "cart-item-subtotal";
        subtotal.textContent = formatoPrecio(
            producto.precio * item.cantidad
        );

        const eliminar = document.createElement("button");
        eliminar.type = "button";
        eliminar.className = "remove-button";
        eliminar.textContent = "Eliminar";
        eliminar.addEventListener("click", () => {
            eliminarProducto(item.id);
        });

        acciones.append(subtotal, eliminar);

        fila.append(informacion, controles, acciones);
        cartItems.appendChild(fila);
    });
}


/* ======================================
   ENVIAR PEDIDO POR WHATSAPP
====================================== */

function enviarPedidoWhatsApp() {
    if (carrito.length === 0) return;

    if (WHATSAPP_NUMBER === "5491100000000") {
        alert("Configurá primero tu número de WhatsApp real en script.js.");
        return;
    }

    const detallePedido = carrito.map(item => {
        const producto = productos.find(
            producto => producto.id === item.id
        );

        const subtotal = producto.precio * item.cantidad;

        return `- ${producto.nombre} (${producto.presentacion}) x ${item.cantidad}: ${formatoPrecio(subtotal)}`;
    });

    const mensaje = [
        "¡Hola, Miga & Miel! Quiero realizar este pedido:",
        "",
        ...detallePedido,
        "",
        `TOTAL: ${formatoPrecio(calcularTotal())}`,
        "",
        "¿Me confirman disponibilidad y modalidad de entrega?",
        "¡Muchas gracias!"
    ].join("\n");

    const url =
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`;

    window.open(url, "_blank");
}


/* ======================================
   EVENTOS DE LOS BOTONES
====================================== */

document.addEventListener("click", event => {
    const boton = event.target.closest("[data-add]");

    if (!boton) return;

    agregarAlCarrito(boton.dataset.add);

    const textoOriginal = boton.textContent;
    boton.textContent = "¡Agregado!";

    setTimeout(() => {
        boton.textContent = textoOriginal;
    }, 900);
});

clearButton.addEventListener("click", vaciarCarrito);

whatsappButton.addEventListener("click", enviarPedidoWhatsApp);


/* ======================================
   INICIAR LA TIENDA
====================================== */

cargarPreciosTarjetas();
cargarListaPrecios();
actualizarCarrito();
