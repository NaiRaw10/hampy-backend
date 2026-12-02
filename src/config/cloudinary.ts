import { v2 as cloudinary} from 'cloudinary';
import multer from 'multer';

cloudinary.config({
  cloud_name: 'rkg6b5yw',
  api_key: '274474843995259',
  api_secret: 'QOi1XRgOyPhTabuhGPIB0BEkzEs',
});

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

export { cloudinary, upload };