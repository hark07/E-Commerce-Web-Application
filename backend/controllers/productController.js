import { v2 as cloudinary } from "cloudinary";
import Product from "../models/Product.js";

// ================================
// Add Product
// ================================
export const addProduct = async (req, res) => {
  try {
    const productData = JSON.parse(req.body.productData);
    const images = req.files;

    if (!images || images.length === 0) {
      return res.json({ success: false, message: "At least 1 image required" });
    }

    const imagesUrl = await Promise.all(
      images.slice(0, 4).map(async (file) => {
        const result = await cloudinary.uploader.upload(file.path, {
          resource_type: "image",
        });
        return result.secure_url;
      }),
    );

    await Product.create({
      ...productData,
      images: imagesUrl,
    });

    res.json({ success: true, message: "Product Added Successfully" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ================================
// List Products
// ================================
export const productList = async (req, res) => {
  try {
    const products = await Product.find({});
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ================================
// Get Product By ID
// ================================
export const productById = async (req, res) => {
  try {
    const { id } = req.body;
    if (!id)
      return res
        .status(400)
        .json({ success: false, message: "Product ID required" });

    const product = await Product.findById(id);
    if (!product)
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });

    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ================================
// Change Stock
// ================================
export const changeStock = async (req, res) => {
  try {
    const { id, inStock } = req.body;
    if (!id)
      return res
        .status(400)
        .json({ success: false, message: "Product ID required" });

    await Product.findByIdAndUpdate(id, { inStock });

    res.json({ success: true, message: "Stock Updated Successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ================================
// Update Product (Replace Old Images)
// ================================
export const productUpdate = async (req, res) => {
  try {
    const { id } = req.params;

    const existingProduct = await Product.findById(id);
    if (!existingProduct) {
      return res.json({ success: false, message: "Product not found" });
    }

    const updateData = JSON.parse(req.body.productData);

    let updatedImages = [...existingProduct.images];

    if (req.files && req.files.length > 0) {
      const indexes = Array.isArray(req.body.indexes)
        ? req.body.indexes
        : [req.body.indexes];

      const uploadedImages = await Promise.all(
        req.files.map(async (file) => {
          const result = await cloudinary.uploader.upload(file.path, {
            resource_type: "image",
          });
          return result.secure_url;
        }),
      );

      // 🔥 Replace only selected images
      uploadedImages.forEach((img, i) => {
        const index = parseInt(indexes[i]);
        if (index >= 0 && index < 4) {
          updatedImages[index] = img;
        }
      });
    }

    updateData.images = updatedImages;

    await Product.findByIdAndUpdate(id, updateData);

    res.json({ success: true, message: "Product Updated Successfully" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ================================
// Delete Product
// ================================
export const productDelete = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id)
      return res
        .status(400)
        .json({ success: false, message: "Product ID required" });

    await Product.findByIdAndDelete(id);

    res.json({ success: true, message: "Product Deleted Successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
