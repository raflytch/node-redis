import { prismaClient } from "../application/database.js";
import { redisClient } from "../application/redis.js";
import { validate } from "../validation/validation.js";
import { createCategoryValidation } from "../validation/category-validation.js";
import { ResponseError } from "../error/response-error.js";

const findAll = async () => {
  const cacheKey = "categories:all";
  const cacheExpiry = 300;

  try {
    const cachedData = await redisClient.get(cacheKey);

    if (cachedData) {
      return JSON.parse(cachedData);
    }

    const categories = await prismaClient.category.findMany({
      where: {
        parent_id: null,
      },
      select: {
        id: true,
        name: true,
        children: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    await redisClient.setex(cacheKey, cacheExpiry, JSON.stringify(categories));

    return categories;
  } catch (error) {
    const categories = await prismaClient.category.findMany({
      where: {
        parent_id: null,
      },
      select: {
        id: true,
        name: true,
        children: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return categories;
  }
};

const create = async (request) => {
  const category = validate(createCategoryValidation, request);

  const existingCategory = await prismaClient.category.findUnique({
    where: {
      id: category.id,
    },
  });

  if (existingCategory) {
    throw new ResponseError(400, "Category ID already exists");
  }

  if (category.parent_id) {
    const parentCategory = await prismaClient.category.findUnique({
      where: {
        id: category.parent_id,
      },
    });

    if (!parentCategory) {
      throw new ResponseError(400, "Parent category not found");
    }
  }

  const result = await prismaClient.category.create({
    data: category,
    select: {
      id: true,
      name: true,
      parent_id: true,
    },
  });

  await clearCache();

  return result;
};

const clearCache = async () => {
  const cacheKey = "categories:all";
  await redisClient.del(cacheKey);
};

export default {
  findAll,
  create,
  clearCache,
};
