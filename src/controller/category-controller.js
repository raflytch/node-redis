import categoryService from "../service/category-service.js";

const findAll = async (req, res, next) => {
  try {
    const categories = await categoryService.findAll();
    res.status(200).json({
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

const create = async (req, res, next) => {
  try {
    const result = await categoryService.create(req.body);
    res.status(200).json({
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  findAll,
  create,
};
