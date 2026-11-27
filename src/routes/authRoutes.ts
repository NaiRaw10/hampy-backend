import { Router } from "express";
import multer from "multer";
import { register, login, getAllUsers, updateProfile } from "../controllers/authController";
import { verifyAdmin } from "../middlewares/authMiddle";

const router = Router();
const upload = multer({storage: multer.memoryStorage() });

router.post('/regis', register);
router.post('/login', login);
router.get('/users', verifyAdmin, getAllUsers);
router.put('/profile/:id', updateProfile);


export default router;