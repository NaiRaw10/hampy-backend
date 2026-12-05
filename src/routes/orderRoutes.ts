import { Request, Response, Router } from "express";
import { checkoutPO, getOrderHistory, updateOrderStatus, } from "../controllers/orderController";

const router = Router();

router.post('/', checkoutPO);
router.get('/:id_user', getOrderHistory);
router.put('/:id_order/status', updateOrderStatus)

export default router;