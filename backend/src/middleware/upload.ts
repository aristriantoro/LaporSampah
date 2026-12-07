import multer from 'multer';
import { MAX_PHOTO_BYTES, PhotoValidationError } from '../utils/image';

export const uploadPhotoMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PHOTO_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);
    if (!allowed.has((file.mimetype || '').toLowerCase())) {
      cb(new PhotoValidationError());
      return;
    }
    cb(null, true);
  },
}).single('photo');
