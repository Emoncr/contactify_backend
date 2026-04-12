import { Schema, model, Document, Types } from 'mongoose';

export interface ICustomField {
  fieldType: string;
  fieldName: string;
  required: boolean;
  label: string;
  placeholder?: string;
  options?: { label: string; value: string }[];
}

export interface IForm extends Document {
  userId: Types.ObjectId;
  businessType: string;
  websiteType: string;
  websiteDomain: string;
  formType: string;
  customFields: ICustomField[];
  createdAt: Date;
  updatedAt: Date;
}

const customFieldSchema = new Schema<ICustomField>({
  fieldType: { type: String, required: true },
  fieldName: { type: String, required: true },
  required: { type: Boolean, default: false },
  label: { type: String, required: true },
  placeholder: { type: String, default: '' },
  options: [
    {
      label: { type: String },
      value: { type: String },
    },
  ],
});

const formSchema = new Schema<IForm>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    businessType: {
      type: String,
      required: [true, 'Business type is required'],
      trim: true,
    },
    websiteType: {
      type: String,
      required: [true, 'Website type is required'],
      trim: true,
    },
    websiteDomain: {
      type: String,
      required: [true, 'Website domain is required'],
      trim: true,
    },
    formType: {
      type: String,
      required: [true, 'Form type is required'],
      trim: true,
    },
    customFields: {
      type: [customFieldSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

// Indexing userId for faster lookups
formSchema.index({ userId: 1 });

export const Form = model<IForm>('Form', formSchema);
