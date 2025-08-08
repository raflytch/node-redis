import Joi from "joi";

const createCategoryValidation = Joi.object({
  id: Joi.string().max(100).required(),
  name: Joi.string().max(100).required(),
  parent_id: Joi.string().max(100).optional(),
});

export { createCategoryValidation };
