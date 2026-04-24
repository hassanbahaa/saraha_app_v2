import { messageRepository } from "../../DB/models/message/message.repository.js";
import { checkUserExist } from "../user/user.service.js";
import { NotFoundException } from "../../constant/index.js";

export const sendMessage = async (data) => {
  const receiver = await checkUserExist(data.receiverId);
  const message = await messageRepository.create(data);
  const messageObj = message.toObject();
  if (messageObj.type === "anonymous") {
    delete messageObj.senderId;
  }
  return messageObj;
};

export const getAllMessages = async (receiverId) => {
  const messages = await messageRepository.getAll({ receiverId });
  return messages.map((msg) => {
    const messageObj = msg.toObject();
    if (messageObj.type === "anonymous") {
      delete messageObj.senderId;
    }
    return messageObj;
  });
};

export const getMessageById = async (messageId, receiverId) => {
  const msg = await messageRepository.getOne({ _id: messageId, receiverId });
  if (!msg) {
    throw new NotFoundException("Message not found or unauthorized");
  }
  const messageObj = msg.toObject();
  if (messageObj.type === "anonymous") {
    delete messageObj.senderId;
  }
  return messageObj;
};
