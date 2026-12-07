import { Request, Response } from "express";
import pool from "../config/db";

export async function checkoutPO(req: Request, res: Response): Promise<void> {
  const { id_user, tanggal_kirim, catatan_po, items } = req.body;

  try {
    const id_order = `ORD-${Date.now()}`;
    let total_harga = 0;

    for (const item of items) {
      const [product]: any = await pool.query(
        "select harga from products where id_product = ?",
        [item.id_product],
      );
      if (product.length > 0) {
        total_harga += Number(product[0].harga) * Number(item.jumlah);
      }
    }

    await pool.query(
      "insert into orders (id_order, id_user, tanggal_kirim, catatan_po, total_harga, status_pesanan) VALUES (?, ?, ?, ?, ?, ?)",
      [id_order, id_user, tanggal_kirim, catatan_po, total_harga, "pending"],
    );

    for (const item of items) {
      const [product]: any = await pool.query(
        "select harga from products where id_product = ?",
        [item.id_product],
      );

      if (product.length > 0) {
        const harga_saat_beli = product[0].harga;
        // Menggunakan tabel 'order_items' (dengan s) sesuai skema SQL
        await pool.query(
          "insert into order_items (id_order, id_product, jumlah, harga_saat_beli) VALUES (?, ?, ?, ?)",
          [id_order, item.id_product, item.jumlah, harga_saat_beli],
        );
      }
    }

    res.status(200).json({
      success: true,
      message: "Pre-order berhasil dibuat!",
      id_order: id_order,
      total_harga: total_harga,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Gagal melakukan checkout pre-order",
      error: error.message,
    });
  }
}

export async function getOrderHistory(
  req: Request,
  res: Response,
): Promise<void> {
  const { id_user } = req.params;

  try {
    const [orders]: any = await pool.query(
      "select * from orders where id_user = ? order by tanggal_pesan desc",
      [id_user],
    );

    for (let order of orders) {
      const [items] = await pool.query(
        `select order_items.jumlah, order_items.harga_saat_beli, products.nama_product, products.image 
        from order_items 
        join products on order_items.id_product = products.id_product
        where order_items.id_order = ?`,
        [order.id_order],
      );
      order.items = items;
    }

    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Gagal memuat riwayat pesanan",
      error: error.message,
    });
  }
}

export async function updateOrderStatus(
  req: Request,
  res: Response,
): Promise<void> {
  const { id_order } = req.params;
  const { status_pesanan } = req.body;

  try {
    await pool.query(
      "update orders set status_pesanan = ? where id_order = ?",
      [status_pesanan, id_order],
    );

    res.status(200).json({
      success: true,
      message: `Status pesanan berhasil diubah menjadi: ${status_pesanan}`,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: "Gagal memperbarui status pesanan",
      error: error.message,
    });
  }
}