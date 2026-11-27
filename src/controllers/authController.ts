import { Request, Response } from "express";
import pool from "../config/db";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import jwt from "jsonwebtoken";
import { error } from "node:console";

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { username, email, password, role } = req.body;

    if (!username || !email || !password) {
      res.status(400).json({
        success: false,
        message: "username, email, dan password wajib diisi!",
      });
      return;
    }

    const [existingUser]: any = await pool.query(
      "select * from users where email = ?",
      [email],
    );

    if (existingUser.length > 0) {
      res.status(400).json({
        success: false,
        message: "Email sudah terdaftar, silakan gunakan email lain.",
      });
      return;
    }

    const userRole = role || "user";
    const [result] = await pool.query<ResultSetHeader>(
      "insert into users (username, email, password, role) values (?, ?, ?, ?)",
      [username, email, password, userRole],
    );

    res.status(201).json({
      success: true,
      message: "Registrasi berhasil! Silakan login.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      error: error,
    });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Email dan password wajib diisi!",
      });
      return;
    }

    const [rows]: any = await pool.query(
      "select * from users where email = ?",
      [email],
    );

    if (rows.length === 0) {
      res.status(401).json({
        success: false,
        message: "Email atau password salah!",
      });
      return;
    }

    const user = rows[0];

    if (user.password !== password) {
      res.status(401).json({
        success: false,
        message: "Email atau password salah!",
      });
      return;
    }

    const secretKey = process.env.JWT_SECRET || "eyang_lagi_mampir!";
    const token = jwt.sign(
      { id_user: user.id_user, email: user.email, role: user.role },
      secretKey,
      { expiresIn: "1d" },
    );

    res.status(200).json({
      success: true,
      message: "Login berhasil!",
      token: token,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      error: error,
    });
  }
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  const { id } = req.params;
  const { username, email, no_hp, alamat, foto_profil } = req.body;

  try {
    await pool.query(
      "update users set usernme= ?, email = ?, no_hp = ?, alamat = ?, foto_profil = ? WHERE id = ?",
      [username, email, no_hp, alamat, foto_profil, id],
    );

    res.status(200).json({
      success: true,
      message: "Profil berhasil diperbarui!",
    });
  } catch (error){
    res.status(500).json({
      success: false,
      message: 'Gagal memperbarui profil',
      error
    })
  }
}

export async function getAllUsers(req: Request, res: Response) {
  try {
    const [row] = await pool.query<RowDataPacket[]>("select * from users");

    return res.status(200).json({
      message: "Berhasil Mengambil Daftar Akun User",
      data: row,
    });
  } catch (error: any) {
    return res.status(500).json({
      message: "Gagal Mengambil Daftar Akun User",
      error: error.message,
    });
  }
}
