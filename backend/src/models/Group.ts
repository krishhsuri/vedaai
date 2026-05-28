import mongoose, { Document, Schema } from 'mongoose';

export interface IStudent {
  name: string;
  rollNumber: string;
}

export interface IGroup extends Document {
  name: string;
  subject: string;
  className: string;
  school: string;
  students: IStudent[];
  createdAt: Date;
  updatedAt: Date;
}

const StudentSchema = new Schema<IStudent>({
  name: { type: String, required: true, trim: true },
  rollNumber: { type: String, required: true, trim: true },
});

const GroupSchema = new Schema<IGroup>(
  {
    name: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    className: { type: String, required: true, trim: true },
    school: { type: String, default: 'Delhi Public School, Sector-4, Bokaro' },
    students: { type: [StudentSchema], default: [] },
  },
  { timestamps: true }
);

export const Group = mongoose.models.Group || mongoose.model<IGroup>('Group', GroupSchema);
