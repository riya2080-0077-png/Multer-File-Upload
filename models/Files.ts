import { Schema, model } from "mongoose";

const fileSchema = new Schema({

  owner: {
    type: Schema.Types.ObjectId,
    required: true
  },

  originalName: {
    type: String,
    required: true
  },

  storedName: {
    type: String,
    required: true,
    unique: true
  },

  mimeType: {
    type: String,
    required: true
  },

  size: {
    type: Number,
    required: true
  },

  deletedAt: {
    type: Date,
    default: null
  }

}, { timestamps: true });

fileSchema.index({ owner: 1, deletedAt: 1 });

export const FileModel = model("File", fileSchema);