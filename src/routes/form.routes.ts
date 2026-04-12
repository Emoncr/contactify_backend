import { Router } from 'express';
import * as formController from '../controllers/form.controller';
import { protect } from '../middlewares/auth.middleware';

const router = Router();

// All form routes are protected
router.use(protect);

router.post('/create', formController.createForm);
router.get('/all', formController.getForms);

router.get('/get/:id', formController.getForm);
router.put('/update/:id', formController.updateForm);
router.patch('/update/:id', formController.patchForm);
router.delete('/delete/:id', formController.deleteForm);

export default router;
