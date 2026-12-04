import { Router } from "express";
import { getCart, addToCart, updateQuantity, removeFromCart } from "../controllers/cartController";

const router = Router();

router.get('/', getCart)
router.post('/', addToCart);
router.put('/:id_cart', updateQuantity);
router.delete('/:id_cart', removeFromCart);


export default router;