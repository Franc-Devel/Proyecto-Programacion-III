const API_URL = "http://localhost:3000/api";
const tablaProductos = document.getElementById("productos");
const formulario = document.getElementById("product-form");
const selectCategoria = document.getElementById("product-category");
let editandoId = null;
async function cargarCategorias() {
  try {
    const res = await fetch(`${API_URL}/categorias`);
    const categorias = await res.json();
    if (selectCategoria) {
      selectCategoria.innerHTML =
        '<option value="">Selecciona una categoría</option>';

      categorias.forEach((cat) => {
        const option = document.createElement("option");
        option.value = cat.id;
        option.textContent = cat.name;
        selectCategoria.appendChild(option);
      });
    }
  } catch (error) {
    console.error("Error al cargar categorías:", error);
  }
}
async function listarProductos() {
  try {
    const res = await fetch(`${API_URL}/productos`);
    const productos = await res.json();
    if (!tablaProductos) return;
    tablaProductos.innerHTML = ""; // Limpiamos las filas anteriores
    if (productos.length === 0) {
      tablaProductos.innerHTML = `<tr><td colspan="4" style="text-align:center;">No hay productos registrados</td></tr>`;
      return;
    }
    productos.forEach((prod) => {
      const fila = document.createElement("tr");
      fila.innerHTML = `
        <td>${prod.name}</td>
        <td>$${prod.price}</td>
        <td>${prod.stock}</td>
        <td>
          <button class="btn-editar" onclick="prepararEdicion(${prod.id}, '${prod.name}', ${prod.price}, ${prod.stock}, ${prod.categoryId})">✏️ Editar</button>
          <button class="btn-eliminar" onclick="eliminarProducto(${prod.id})">❌ Borrar</button>
        </td>
      `;
      tablaProductos.appendChild(fila);
    });
  } catch (error) {
    console.error("Error al listar productos:", error);
  }
}
if (formulario) {
  formulario.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("product-name").value;
    const price = document.getElementById("product-price").value;
    const stock = document.getElementById("product-stock").value;
    const categoryId = document.getElementById("product-category").value;
    const productoData = { name, price, stock, categoryId };
    try {
      let url = `${API_URL}/productos`;
      let method = "POST";
      if (editandoId) {
        url = `${API_URL}/productos/${editandoId}`;
        method = "PUT";
      }
      const res = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productoData),
      });
      const resultado = await res.json();
      if (!res.ok) {
        alert(`Error: ${resultado.error}`);
        return;
      }
      formulario.reset();
      editandoId = null;
      const botonSubmit = document.getElementById("btn-product");
      if (botonSubmit) botonSubmit.textContent = "Agregar Producto";
      listarProductos();
    } catch (error) {
      console.error("Error al procesar el formulario:", error);
    }
  });
}
window.prepararEdicion = function (id, name, price, stock, categoryId) {
  editandoId = id;
  document.getElementById("product-name").value = name;
  document.getElementById("product-price").value = price;
  document.getElementById("product-stock").value = stock;
  document.getElementById("product-category").value = categoryId;

  const botonSubmit = document.getElementById("btn-product");
  if (botonSubmit) botonSubmit.textContent = "Actualizar Cambios";
};
window.eliminarProducto = async function (id) {
  if (!confirm("¿Estás seguro de que querés eliminar este producto?")) return;
  try {
    const res = await fetch(`${API_URL}/productos/${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      listarProductos();
    } else {
      const resultado = await res.json();
      alert(`Error: ${resultado.error}`);
    }
  } catch (error) {
    console.error("Error al eliminar producto:", error);
  }
};
document.addEventListener("DOMContentLoaded", () => {
  cargarCategorias();
  listarProductos();
});
