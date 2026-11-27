import { Response, NextFunction } from "express";

export async function verifyAdmin(req: any, res: Response, next: NextFunction) {
    if(req.users && req.users.role === 'Admin'){
        next();
    } else {
        res.status(401).json({
            message: 'Akses di Tolak! Khusus Admin'
        })
    }
}