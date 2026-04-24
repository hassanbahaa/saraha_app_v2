import {
  sendMessage,
  getAllMessages,
  getMessageById,
} from "./message.service.js";
import { userRepository } from "../../DB/models/user/user.repository.js";
import { NotFoundException } from "../../constant/index.js";

export const sendMessageHandler = async (req, res, next) => {
  try {
    const { receiverId, content, type } = req.body;

    const receiver = await userRepository.getOne({ _id: receiverId });
    if (!receiver) {
      throw new NotFoundException("Receiver user not found");
    }

    const data = { receiverId, content, type };

    if (req.user) {
      data.senderId = req.user.userId || req.user.id;
    }
    if (req.file) {
      data.imagePath = req.file.filename;
    }

    const message = await sendMessage(data);
    res.status(201).json({ message: "Message sent", data: message });
  } catch (err) {
    next(err);
  }
};

export const getMessagesHandler = async (req, res, next) => {
  try {
    const messages = await getAllMessages(req.user.userId || req.user.id);
    res.status(200).json({ messages });
  } catch (err) {
    next(err);
  }
};

export const getSpecificMessageHandler = async (req, res, next) => {
  try {
    const { id } = req.params;
    const message = await getMessageById(id, req.user.userId || req.user.id);
    res.status(200).json({ message });
  } catch (err) {
    next(err);
  }
};
