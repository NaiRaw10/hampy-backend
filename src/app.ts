import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import pool from './config/db';
import authRoutes from './routes/authRoutes';
import productRoutes from './routes/productRoutes';
import cartRoutes from './routes/cartRoutes';
import profileRoutes from './routes/profileRoutes';

const app: Application = express();
const PORT= process.env.PORT || 3000;


app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/product', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/hampers-cart', cartRoutes);
app.use('/api/users/profile', profileRoutes);

app.listen(Number(PORT), () => {
  console.log(`Server berjalan di port ${PORT}`);
});