import { Request, Response } from "express";
import pool from "../config/db";
import { error } from "node:console";
import { cloudinary } from "../config/cloudinary";

export async function getProducts(req: Request, res: Response): Promise<void> {
  try {
    const [data] = await pool.query("select * from products");
    res.status(200).json({
      success: true,
      data: data,
    });
  } catch {
    res.status(500).json({
      message: "Gagal mengambil data produk",
      success: false,
      error,
    });
  }
}

export async function addProduct(req: Request, res: Response): Promise<void> {
  const { nama_product, kategori, harga, deskripsi, stok, image } = req.body;
  try {

    let image = null;
    if (req.file) {
      const uploadPromise = new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'hampy_products' },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        stream.end(req.file!.buffer);
      });

      const uploadResult: any = await uploadPromise;
      image = uploadResult.secure_url;
    }

    const [result]: any = await pool.query(
      "insert into products (nama_product, kategori, harga, deskripsi, stok, image) values (?, ?, ?, ?, ?, ?)",
      [nama_product, kategori, harga, deskripsi, stok, image],
    );
    res.status(200).json({
      success: true,
      message: "Berhasil Menambahkan Produk!",
      product_id: result.insertId,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Gagal Menambahkan Produk!",
      error,
    });
  }
}

export async function editProduct(req: Request, res: Response) {
  const { id } = req.params;
  const { nama_product, kategori, harga, deskripsi, stok, image } = req.body;

  try {
    (await pool.query(
      "update products set nama_product = ?, kategori = ?, harga = ?, deskripsi = ?, stok = ?, image = ? where id = ?",
    ),
      [nama_product, kategori, harga, deskripsi, stok, image, id]);
    res.status(200).json({
      success: true,
      message: "Produk berhasil diperbarui!",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Gagal memperbarui produk",
      error,
    });
  }
}

export async function deleteProduct(req: Request, res: Response) {
  const { id } = req.params;

  try {
    await pool.query("delete from products where id_product = ?", [id]);
    res.status(200).json({
      success: true,
      message: "Produk berhasil dihapus!",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Gagal menghapus produk",
      error,
    });
  }
}