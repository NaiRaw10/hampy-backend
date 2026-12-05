import { Router } from "express";
import { 
  getCart, 
  addToCart, 
  updateQuantity, 
  removeFromCart, 
  addHampersToCart
} from "../controllers/cartController";

const router = Router();

router.get('/', getCart);
router.post('/', addToCart);
router.post('/hampers-cart', addHampersToCart);
router.put('/:id_cart', updateQuantity);
router.delete('/:id_cart', removeFromCart);

export default router;