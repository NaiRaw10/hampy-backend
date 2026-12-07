import { Request, Response } from "express";
import pool from "../config/db";
import { cloudinary } from "../config/cloudinary";

export async function updateProfile(
  req: Request,
  res: Response,
): Promise<void> {
  const { id } = req.params;
  const { username, no_hp, alamat } = req.body;

  try {
    let fotoUrl: string | null = null;

    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "hampy_profiles",
      });
      fotoUrl = result.secure_url;
    }

    if (fotoUrl) {
      await pool.query(
        "update users set username = ?, no_hp = ?, alamat = ?, foto_profil = ? where id_user = ?",
        [username, no_hp, alamat, fotoUrl, id],
      );
    } else {
      await pool.query(
        "update users set username = ?, no_hp = ?, alamat = ? where id_user = ?",
        [username, no_hp, alamat, id],
      );
    }

    const [updatedUser]: any = await pool.query(
      "select id_user, username, email, no_hp, alamat, foto_profil from users where id_user = ?",
      [id],
    );

    res.status(200).json({
      success: true,
      message: "Profil berhasil diperbarui!",
      data: updatedUser[0],
    });
  } catch (error: any) {
    console.error("ERROR UPDATE PROFILE:", error);
    res.status(500).json({
      success: false,
      message: "Gagal memperbarui profil",
      error: error.message,
    });
  }
}
