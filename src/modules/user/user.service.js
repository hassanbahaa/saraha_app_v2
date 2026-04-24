import { userRepository } from "../../DB/models/user/user.repository.js";
import { NotFoundException, SYS_ROLE } from "../../constant/index.js";

export const checkUserExist = async (email) => {
  return await userRepository.getOne({ email });
};

export const getProfile = async (userId) => {
  return await userRepository.getOne({ _id: userId, isDeleted: false });
};

export const getPublicProfile = async (userId, requester) => {
  const user = await userRepository.getOne({ _id: userId, isDeleted: false });
  if (!user) throw new NotFoundException("User not found");

  if (!requester || (requester.userId !== userId && requester.id !== userId)) {
    await userRepository.update({ _id: userId }, { $inc: { visitCount: 1 } });
  }

  const publicProfile = {
    userName: user.userName,
    profilePicUrl: user.profilePicUrl,
    coverImages: user.coverImages,
    gallery: user.gallery,
  };

  if (requester && requester.role === SYS_ROLE.ADMIN) {
    publicProfile.visitCount = user.visitCount;
  }

  return publicProfile;
};

export const updateProfile = async (userId, data) => {
  const user = await userRepository.getById(userId);
  if (!user) throw new NotFoundException("User not found");

  if (data.profilePicUrl && user.profilePicUrl && data.profilePicUrl !== user.profilePicUrl) {
    await userRepository.update(
      { _id: userId },
      { $addToSet: { gallery: user.profilePicUrl } }
    );
  }

  return await userRepository.update({ _id: userId }, data, { new: true });
};

export const updateCoverImages = async (userId, files) => {
  const user = await userRepository.getById(userId);
  if (!user) throw new NotFoundException("User not found");

  const newCovers = files.map(f => f.filename);
  const totalCount = (user.coverImages?.length || 0) + newCovers.length;

  if (totalCount !== 2) {
    throw new Error(`Total cover images must be exactly 2. Currently you have ${user.coverImages?.length || 0} and tried to upload ${newCovers.length}.`);
  }

  return await userRepository.update(
    { _id: userId },
    { $push: { coverImages: { $each: newCovers } } },
    { new: true }
  );
};

export const deleteProfile = async (userId) => {
  return await userRepository.update(
    { _id: userId },
    { isDeleted: true },
    { new: true },
  );
};
