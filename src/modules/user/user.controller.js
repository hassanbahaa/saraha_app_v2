import { 
  getProfile, 
  updateProfile, 
  deleteProfile, 
  getPublicProfile, 
  updateCoverImages 
} from "./user.service.js";

export const getProfileHandler = async (req, res, next) => {
  try {
    const user = await getProfile(req.user.userId || req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found or deleted" });
    }
    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
};

export const getPublicProfileHandler = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const profile = await getPublicProfile(userId, req.user);
    res.status(200).json({ profile });
  } catch (err) {
    next(err);
  }
};

export const updateProfileHandler = async (req, res, next) => {
  try {
    let data = req.body;
    if (req.file) {
      data.profilePicUrl = req.file.filename;
    }
    const user = await updateProfile(req.user.userId || req.user.id, data);
    res.status(200).json({ message: "Profile updated", user });
  } catch (err) {
    next(err);
  }
};

export const updateCoverImagesHandler = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "Please upload at least one cover image" });
    }
    const user = await updateCoverImages(req.user.userId || req.user.id, req.files);
    res.status(200).json({ message: "Cover images updated", user });
  } catch (err) {
    next(err);
  }
};

export const deleteProfileHandler = async (req, res, next) => {
  try {
    await deleteProfile(req.user.userId || req.user.id);
    res.status(200).json({ message: "Profile deleted successfully" });
  } catch (err) {
    next(err);
  }
};