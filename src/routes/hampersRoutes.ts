import { Router } from "express";
import {createCustomHampers, addItemToHampers, removeItemFromHampers} from '../controllers/hampersController';

const router = Router();

router.post('/', createCustomHampers);
router.post('/item', addItemToHampers);
router.delete('/item/:id_hampers_item', removeItemFromHampers);

export default router;