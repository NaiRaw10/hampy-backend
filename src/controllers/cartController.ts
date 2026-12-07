import { Request, Response } from "express";
import pool from "../config/db";
import { error } from "node:console";

export async function getCart(req: Request, res: Response): Promise<void> {
  const { id_user } = req.query;

  try {
    const [cartItems]: any = await pool.query(
      `select c.id_cart, c.id_user, c.id_product, c.jumlah, c.catatan, 
              p.nama_product, p.harga, p.image 
       from carts c
       join products p on c.id_product = p.id_product
       where c.id_user = ?`,
      [id_user],
    );

    res.status(200).json({
      success: true,
      data: cartItems,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Gagal mengambil data keranjang",
      error: error.message,
    });
  }
}

export async function addToCart(req: Request, res: Response): Promise<void> {
  const { id_user, id_product, jumlah, id_cart } = req.body;

  try {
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
        "insert into carts (id_user, id_product, jumlah) values (?, ?, ?)",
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

export async function addHampersToCart(
  req: Request,
  res: Response,
): Promise<void> {
  const { id_user, ukuran_box, pita_hiasan, kartu_ucapan, total_harga, items } =
    req.body;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [hampersResult]: any = await connection.query(
      "insert into hampers (id_user, ukuran_box, pita_hiasan, kartu_ucapan, total_harga) values (?, ?, ?, ?, ?)",
      [id_user, ukuran_box, pita_hiasan, kartu_ucapan, total_harga],
    );
    const idHampers = hampersResult.insertId;

    for (const item of items) {
      await connection.query(
        "insert into hampers_items (id_hampers, id_product, jumlah_item) VALUES (?, ?, ?)",
        [idHampers, item.id_product, item.jumlah_item],
      );
    }
    await connection.commit();
    connection.release();

    res.status(201).json({
      success: true,
      message: "Custom Hampers berhasil ditambahkan!",
    });
  } catch (error: any) {
    await connection.rollback();
    connection.release();
    res.status(500).json({
      success: false,
      message: "Gagal menyimpan hampers",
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
