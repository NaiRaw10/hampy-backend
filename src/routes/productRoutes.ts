import { Router } from "express";
import { addProduct, deleteProduct, editProduct, getProducts } from "../controllers/productController";
import { upload } from '../config/cloudinary';

const router = Router();

router.get('/', getProducts);
router.post('/', upload.single('image'), addProduct);
router.post('/:id', editProduct);
router.delete('/:id', deleteProduct);

export default router;