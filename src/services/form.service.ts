import { Form, IForm } from '../models/Form.model';
import { ApiError } from '../utils/ApiError';

/**
 * Create a new form
 */
export const createForm = async (formData: Partial<IForm>) => {
  return await Form.create(formData);
};

/**
 * Get all forms for a user
 */
export const getFormsByUserId = async (userId: string) => {
  return await Form.find({ userId });
};

/**
 * Get a single form by ID
 */
export const getFormById = async (formId: string, userId: string) => {
  const form = await Form.findOne({ _id: formId, userId });
  if (!form) {
    throw new ApiError(404, 'Form not found');
  }
  return form;
};

/**
 * Update a form
 */
export const updateForm = async (formId: string, userId: string, updateData: Partial<IForm>) => {
  const form = await Form.findOneAndUpdate({ _id: formId, userId }, updateData, {
    new: true,
    runValidators: true,
  });
  if (!form) {
    throw new ApiError(404, 'Form not found');
  }
  return form;
};

/**
 * Delete a form
 */
export const deleteForm = async (formId: string, userId: string) => {
  const form = await Form.findOneAndDelete({ _id: formId, userId });
  if (!form) {
    throw new ApiError(404, 'Form not found');
  }
  return form;
};
