import { Request, Response } from "express";
import pool from "../config/db";
import { error } from "node:console";

export async function getCart(req: Request, res: Response) {
  const { id_user } = req.query;

  try {
    const [data]: any = await pool.query(
      "select carts.id_cart, carts.jumlah, products.id_product, products.nama_product, products.harga, products.image from carts join products on carts.id_product = products.id_product where carts.id_user =?",
      [id_user],
    );

    res.status(200).json({
      succes: true,
      data,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Gagal mengambil keranjang",
      error: error.message,
    });
  }
}

export async function addToCart(req: Request, res: Response): Promise<void> {
  const { id_user, id_product, jumlah, id_cart } = req.body;

  try {
    // JIKA ADA id_cart (Artinya update dari tombol + / - di keranjang)
    if (id_cart) {
      await pool.query("update carts set jumlah = ? where id_cart = ?", [
        jumlah,
        id_cart,
      ]);
      res.status(200).json({
        success: true,
        message: "Jumlah produk di keranjang diperbarui!",
      });
      return;
    }

    // JIKA TIDAK ADA id_cart (Artinya tambah baru dari Halaman Detail Produk)
    const [hasil]: any = await pool.query(
      "select * from carts where id_user = ? AND id_product = ?",
      [id_user, id_product],
    );

    if (hasil.length > 0) {
      const newJumlah = hasil[0].jumlah + (jumlah || 1);
      await pool.query("update carts set jumlah = ? where id_cart = ?", [
        newJumlah,
        hasil[0].id_cart,
      ]);
      res.status(200).json({
        success: true,
        message: "Jumlah produk di keranjang diperbarui!",
      });
    } else {
      await pool.query(
        "INSERT INTO carts (id_user, id_product, jumlah) VALUES (?, ?, ?)",
        [id_user, id_product, jumlah || 1],
      );
      res.status(201).json({
        success: true,
        message: "Produk berhasil ditambahkan ke keranjang!",
      });
    }
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Gagal menambah ke keranjang",
      error: error.message,
    });
  }
}

export async function updateQuantity(
  req: Request,
  res: Response,
): Promise<void> {
  const { id_cart } = req.params;
  const { jumlah } = req.body;

  try {
    await pool.query("update carts set jumlah = ? where id_cart = ?", [
      jumlah,
      id_cart,
    ]);
    res.status(200).json({ success: true, message: "Jumlah berhasil diubah!" });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Gagal mengubah jumlah", error });
  }
}

export async function removeFromCart(
  req: Request,
  res: Response,
): Promise<void> {
  const { id_cart } = req.params;

  try {
    await pool.query("delete from carts where id_cart = ?", [id_cart]);
    res.status(200).json({
      success: true,
      message: "Item berhasil dihapus dari keranjang!",
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Gagal menghapus item", error });
  }
}
