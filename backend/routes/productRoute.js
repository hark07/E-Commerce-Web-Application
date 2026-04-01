import express from "express";
import { upload } from "../configs/multer.js";
import authSeller from "../middleware/authSeller.js";

import {
  addProduct,
  changeStock,
  productById,
  productDelete,
  productList,
  productUpdate,
} from "../controllers/productController.js";

const productRouter = express.Router();

// Add Product (max 4 images)
productRouter.post("/add", authSeller, upload.array("images", 4), addProduct);

// List Products
productRouter.get("/list", productList);

// Get Product by ID
productRouter.post("/id", productById);

// Change Stock
productRouter.post("/stock", authSeller, changeStock);

// Update Product (replace old images, max 4)
productRouter.put(
  "/update/:id",
  authSeller,
  upload.array("images", 4),
  productUpdate,
);

// Delete Product
productRouter.delete("/delete/:id", authSeller, productDelete);

export default productRouter;
