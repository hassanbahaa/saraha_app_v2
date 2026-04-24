import { model, Schema } from "mongoose";

const schema = new Schema(
  {
    receiverId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      // optional for anonymous messages
    },
    content: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["anonymous", "public"],
      default: "public",
    },
    imagePath: {
      type: String,
    },
  },
  { timestamps: true }
);

export const Message = model("Message", schema);
