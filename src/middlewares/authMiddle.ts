import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export async function verifyAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        res.status(401).json({ 
            success: false, 
            message: "Token akses tidak di temukan!" 
        });
        return;
    }

    try {
        const secretKey = process.env.JWT_SECRET || 'eyang_lagi_mampir!';
        const decoded: any = jwt.verify(token, secretKey);

        if (decoded.role !== 'admin') {
            res.status(403).json({ 
                success: false, 
                message: "Akses ditolak! Khusus Admin." 
            });
            return;
        }

        next();
    } catch (error) {
        res.status(403).json({ 
            success: false, 
            message: "Token tidak valid atau sudah kedaluwarsa." 
        });
    }
}