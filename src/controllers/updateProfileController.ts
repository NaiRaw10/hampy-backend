import { Request, Response } from "express";
import pool from "../config/db";
import { cloudinary } from "../config/cloudinary";

export async function updateProfile(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const { username, no_hp, alamat } = req.body;

  try {
    let fotoUrl: string | null = null;

    if (req.file) {
      fotoUrl = await new Promise<string>((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { folder: "hampy_profiles" },
          (error, result) => {
            if (error) return reject(error);
            resolve(result!.secure_url);
          }
        );
        uploadStream.end(req.file!.buffer);
      });
    }

    if (fotoUrl) {
      await pool.query(
        "update users set username = ?, no_hp = ?, alamat = ?, foto_profil = ? where id_user = ?",
        [username, no_hp, alamat, fotoUrl, id]
      );
    } else {
      await pool.query(
        "update users set username = ?, no_hp = ?, alamat = ? where id_user = ?",
        [username, no_hp, alamat, id]
      );
    }

    const [updatedUser]: any = await pool.query(
      "select id_user, username, email, no_hp, alamat, foto_profil from users where id_user = ?",
      [id]
    );

    res.status(200).json({
      success: true,
      message: "Profil dan foto berhasil diperbarui!",
      data: updatedUser[0],
    });
  } catch (error: any) {
    console.error("error update profile:", error);
    res.status(500).json({
      success: false,
      message: "Gagal memperbarui profil",
      error: error.message,
    });
  }
}