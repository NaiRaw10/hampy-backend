import { Request, Response, Router } from "express";
import { updateProfile } from "../controllers/updateProfileController";
import { upload } from '../config/cloudinary';


const router = Router();

router.post('/', updateProfile)

export default router;