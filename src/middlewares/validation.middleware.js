export const validationMiddleware = (schema) => {
  return (req, res, next) => {
    const data = { ...req.body, ...req.params, ...req.query };
    const { error } = schema.validate(data, { abortEarly: false });
    
    if (error) {
        const errorMessages = error.details.map((detail) => detail.message);
        return res.status(400).json({ messages: errorMessages });
    }
    
    next();
  };
};
