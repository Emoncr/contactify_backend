import { Request, Response, NextFunction } from 'express';
import * as formService from '../services/form.service';

/**
 * POST /forms
 * Create a new form
 */
export const createForm = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const form = await formService.createForm({ ...req.body, userId });
    res.status(201).json({
      success: true,
      data: form,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /forms
 * Get all forms for the current user
 */
export const getForms = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const forms = await formService.getFormsByUserId(userId as string);
    res.status(200).json({
      success: true,
      data: forms,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /forms/:id
 * Get a single form by ID
 */
export const getForm = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const form = await formService.getFormById(id, userId as string);
    res.status(200).json({
      success: true,
      data: form,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /forms/:id
 * Update a form (Full update)
 */
export const updateForm = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const form = await formService.updateForm(id, userId as string, req.body);
    res.status(200).json({
      success: true,
      data: form,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /forms/:id
 * Partial update a form
 */
export const patchForm = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const form = await formService.updateForm(id, userId as string, req.body);
    res.status(200).json({
      success: true,
      data: form,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /forms/:id
 * Delete a form
 */
export const deleteForm = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    await formService.deleteForm(id, userId as string);
    res.status(200).json({
      success: true,
      message: 'Form deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
