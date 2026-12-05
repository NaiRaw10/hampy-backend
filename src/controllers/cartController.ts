import { Request, Response } from "express";
import pool from "../config/db";
import { error } from "node:console";

export async function getCart(req: Request, res: Response): Promise<void> {
  const { id_user } = req.query;

  try {
    // 1. Ambil keranjang produk satuan
    const [cartProducts]: any = await pool.query(
      `SELECT c.id_cart, c.jumlah, p.id_product, p.nama_product, p.harga, p.image, NULL as catatan 
       FROM carts c 
       JOIN products p ON c.id_product = p.id_product 
       WHERE c.id_user = ?`,
      [id_user],
    );

    // 2. Ambil keranjang custom hampers beserta rincian kuenya
    const [hampersList]: any = await pool.query(
      `SELECT h.id_hampers as id_cart, 1 as jumlah, h.total_harga as harga, h.ukuran_box, h.pita_hiasan, h.kartu_ucapan 
       FROM hampers h 
       WHERE h.id_user = ?`,
      [id_user],
    );

    // Untuk setiap hampers, ambil daftar item kue di dalamnya (dari tabel hampers_items)
    const formattedHampers = [];
    for (let h of hampersList) {
      const [items]: any = await pool.query(
        `SELECT p.nama_product 
         FROM hampers_items hi 
         JOIN products p ON hi.id_product = p.id_product 
         WHERE hi.id_hampers = ?`,
        [h.id_cart],
      );

      // Buat teks catatan rincian isi kue hampers
      const rincianKue = items
        .map((i: any) => `• ${i.nama_product}`)
        .join("\n");

      formattedHampers.push({
        id_cart: `hampers_${h.id_cart}`, // Penanda unik untuk hampers
        jumlah: 1,
        harga: h.harga,
        nama_product: `Hampers ${h.ukuran_box}`,
        image: "https://via.placeholder.com/150", // Ganti dengan URL gambar box hampers jika ada
        catatan: `${rincianKue}\nPita: ${h.pita_hiasan} | Ucapan: ${h.kartu_ucapan || "-"}`,
      });
    }

    // Gabungkan produk satuan dan hampers menjadi satu list keranjang
    const allCartData = [...cartProducts, ...formattedHampers];

    res.status(200).json({
      success: true,
      data: allCartData,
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
      "INSERT INTO hampers (id_user, ukuran_box, pita_hiasan, kartu_ucapan, total_harga) VALUES (?, ?, ?, ?, ?)",
      [id_user, ukuran_box, pita_hiasan, kartu_ucapan, total_harga],
    );
    const idHampers = hampersResult.insertId;

    for (const item of items) {
      await connection.query(
        "INSERT INTO hampers_items (id_hampers, id_product, jumlah_item) VALUES (?, ?, ?)",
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
