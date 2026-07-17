import { Router } from 'express';
import multer from 'multer';
import DocumentController from '../controllers/DocumentController.js';
import auth from '../middleware/auth.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

const router = Router();

router.use(auth);

router.get('/', DocumentController.list);
router.post('/', DocumentController.create);
router.post('/upload', upload.single('file'), DocumentController.upload);
router.get('/:id', DocumentController.get);
router.put('/:id', DocumentController.update);
router.delete('/:id', DocumentController.remove);
router.post('/:id/share', DocumentController.share);
router.post('/:id/unshare', DocumentController.unshare);

export default router;
