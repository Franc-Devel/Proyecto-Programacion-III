import express from "express";
import { prisma } from "./db.js";
const app = express();
app.use(express.json());
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept",
  );
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  next();
});
app.get("/api/categorias", async (req, res) => {
  try {
    const categorias = await prisma.category.findMany();
    res.json(categorias);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener las categorías" });
  }
});
app.get("/api/productos", async (req, res) => {
  try {
    const productos = await prisma.product.findMany({
      include: { category: true },
    });
    res.json(productos);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener los productos" });
  }
});
app.get("/api/productos/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const producto = await prisma.product.findUnique({
      where: { id: parseInt(id) },
      include: { category: true },
    });
    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado." });
    }
    res.json(producto);
  } catch (error) {
    res.status(500).json({ error: "Error al buscar el producto" });
  }
});
app.post("/api/productos", async (req, res) => {
  const { name, price, stock, categoryId } = req.body;
  if (!name || name.trim() === "") {
    return res.status(400).json({ error: "El nombre es obligatorio." });
  }
  if (price === undefined || price < 0) {
    return res
      .status(400)
      .json({ error: "El precio debe ser un número válido." });
  }
  if (stock === undefined || stock < 0) {
    return res.status(400).json({ error: "El stock debe ser válido." });
  }
  if (!categoryId) {
    return res.status(400).json({ error: "Debe especificar una categoría." });
  }
  try {
    const categoriaExiste = await prisma.category.findUnique({
      where: { id: parseInt(categoryId) },
    });
    if (!categoriaExiste) {
      return res
        .status(404)
        .json({ error: "La categoría especificada no existe." });
    }
    const nuevoProducto = await prisma.product.create({
      data: {
        name,
        price: parseFloat(price),
        stock: parseInt(stock),
        categoryId: parseInt(categoryId),
      },
    });
    res.status(201).json(nuevoProducto);
  } catch (error) {
    res.status(500).json({ error: "Error al guardar el producto" });
  }
});
app.put("/api/productos/:id", async (req, res) => {
  const { id } = req.params;
  const { name, price, stock, categoryId } = req.body;
  try {
    const productoExiste = await prisma.product.findUnique({
      where: { id: parseInt(id) },
    });
    if (!productoExiste) {
      return res.status(404).json({ error: "El producto no existe." });
    }
    const productoActualizado = await prisma.product.update({
      where: { id: parseInt(id) },
      data: {
        name: name !== undefined ? name : productoExiste.name,
        price: price !== undefined ? parseFloat(price) : productoExiste.price,
        stock: stock !== undefined ? parseInt(stock) : productoExiste.stock,
        categoryId:
          categoryId !== undefined
            ? parseInt(categoryId)
            : productoExiste.categoryId,
      },
    });
    res.json(productoActualizado);
  } catch (error) {
    res.status(500).json({ error: "Error al actualizar el producto" });
  }
});
app.delete("/api/productos/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const productoExiste = await prisma.product.findUnique({
      where: { id: parseInt(id) },
    });
    if (!productoExiste) {
      return res.status(404).json({ error: "El producto no existe." });
    }
    await prisma.product.delete({
      where: { id: parseInt(id) },
    });
    res.json({ message: "Producto eliminado correctamente." });
  } catch (error) {
    res.status(500).json({ error: "Error al eliminar el producto" });
  }
});
app.get("/api/seed", async (req, res) => {
  try {
    const categoriasAInsertar = ["Electrónica", "Indumentaria", "Bazar"];
    for (const nombre of categoriasAInsertar) {
      await prisma.category.upsert({
        where: { name: nombre },
        update: {},
        create: { name: nombre },
      });
    }
    res.json({
      message: "Categorías de prueba creadas o verificadas con éxito",
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ error: "Error en el seeding", detalles: error.message });
  }
});
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor backend corriendo en http://localhost:${PORT}`);
});
