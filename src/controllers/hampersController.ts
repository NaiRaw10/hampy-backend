import { Request, Response } from "express";
import pool from "../config/db";

function calculateHampersPrice(ukuran_box: string, pita_hiasa: string): number {
  let hargaBox = 0;
  let hargaPita = 5000;

  const box = ukuran_box ? ukuran_box.toLowerCase() : "";
  if (box === "kecil") {
    hargaBox = 20000;
  } else if (box === "sedang") {
    hargaBox = 45000;
  } else if (box === "besar") {
    hargaBox = 75000;
  } else {
    hargaBox = 12000;
  }

  const pita = pita_hiasa ? pita_hiasa.toLowerCase() : "";
  if (pita.includes("pita emas")) {
    hargaPita = 10000;
  } else if (pita.includes("pita satin")) {
    hargaPita = 7000;
  } else {
    hargaPita = 5000;
  }

  return hargaBox + hargaPita;
}


export async function createCustomHampers(
  req: Request,
  res: Response,
): Promise<void> {
  const { id_user, ukuran_box, pita_hiasan, kartu_ucapan } = req.body;

  try {
    const total_harga = calculateHampersPrice(ukuran_box, pita_hiasan);

    const [result]: any = await pool.query(
      " insert into hampers (id_user, ukuran_box, pita_hiasan, kartu_ucapan, total_harga) VALUES (?, ?, ?, ?, ?)",
      [id_user, ukuran_box, pita_hiasan, kartu_ucapan, total_harga],
    );

    res.status(200).json({
      success: true,
      message: "Custom hampers berhasil dibuat!",
      id_hampers: result.insertId,
      total_harga: total_harga,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Gagal membuat custom hampers",
      error,
    });
  }
}


export async function getHampers(req: Request, res: Response) {
  const { id_user } = req.params;

  try {
    const [row] = await pool.query("select * from hampers where id_user = ?", [
      id_user,
    ]);

    res.status(200).json({
      success: true,
      data: row,
    });
  } catch (error) {
    res.status(500).json({
        success: false,
        message: 'Gagal mengambil data hampers',
        error
    })
  }
}


export async function addItemToHampers(req: Request, res: Response): Promise<void> {
    const { id_hampers, id_product, jumlah_item } = req.body;

    try {
        await pool.query(
            'insert into hampers_item (id_hampers, id_product, jumlah_item) VALUES (?, ?, ?)',
            [id_hampers, id_product, jumlah_item || 1]
        );

        res.status(201).json({
            success: true,
            message: 'Kue berhasil ditambahkan ke dalam hampers!'
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menambah kue ke hampers', error });
    }
}


export async function removeItemFromHampers(req: Request, res: Response): Promise<void> {
    const { id_hampers_item } = req.params;

    try {
        await pool.query('DELETE FROM hampers_item WHERE id_hampers_item = ?', [id_hampers_item]);

        res.status(200).json({
            success: true,
            message: 'Kue berhasil dihapus dari hampers!'
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Gagal menghapus kue dari hampers', error });
    }
}