const generateMessage = (entity) => {
  return {
    NOT_FOUND: `${entity} not found`,
    CREATED: `${entity} created successfully`,
    UPDATED: `${entity} updated successfully`,
    DELETED: `${entity} deleted successfully`,
    ALREADY_EXIST: `${entity} already exist`,
    INVALID_EMAIL_OR_PASSWORD: `Invalid Email or password`,
    NOT_AUTHORIZED: `${entity} not authorized`,
    INVALID_TOKEN: `Invalid token`,
    FailToCreate: `Fail to create ${entity}`,
    FailToUpdate: `Fail to update ${entity}`,
    FailToDelete: `Fail to delete ${entity}`,
  };
};

export const SYS_MESSAGES = {
  user: generateMessage("User"),
};
