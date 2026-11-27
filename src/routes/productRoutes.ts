import { Router } from "express";
import { addProduct, deleteProduct, editProduct, getProducts } from "../controllers/productController";

const router = Router();

router.get('/', getProducts);
router.post('/', addProduct);
router.post('/id', editProduct);
router.delete('/id', deleteProduct);

export default router;