import { Request, Response, Router } from "express";
import { updateProfile } from "../controllers/updateProfileController";
import { upload } from '../config/cloudinary';

const router = Router();

router.put('/:id', upload.single('foto_profil'), updateProfile);

export default router;