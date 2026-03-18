'use strict';
const productsRepo = require('./products.repository');
const { NotFoundError, ConflictError } = require('../../utils/errors');
const { getSortClause } = require('../../utils/pagination');

const SORT_FIELDS = ['name', 'price', 'stock', 'created_at'];

const getAll = async ({ limit, offset, categoryId, search, minPrice, maxPrice, sortBy, sortOrder }) => {
  const sortClause = getSortClause(sortBy, sortOrder, SORT_FIELDS);
  return productsRepo.findAll({ limit, offset, categoryId, search, minPrice, maxPrice, sortClause });
};

const getById = async (id) => {
  const product = await productsRepo.findById(id);
  if (!product) throw new NotFoundError('Product not found');
  return product;
};

const create = async (data) => {
  return productsRepo.create(data);
};

const update = async (id, data) => {
  const fields = {};
  if (data.name !== undefined)        fields.name = data.name;
  if (data.description !== undefined) fields.description = data.description;
  if (data.price !== undefined)       fields.price = data.price;
  if (data.stock !== undefined)       fields.stock = data.stock;
  if (data.sku !== undefined)         fields.sku = data.sku;
  if (data.categoryId !== undefined)  fields.category_id = data.categoryId;
  if (data.is_active !== undefined)   fields.is_active = data.is_active;

  const product = await productsRepo.updateById(id, fields);
  if (!product) throw new NotFoundError('Product not found');
  return product;
};

const remove = async (id) => {
  const product = await productsRepo.findById(id);
  if (!product) throw new NotFoundError('Product not found');
  await productsRepo.softDelete(id);
};

const addReview = async (productId, userId, rating, comment) => {
  const product = await productsRepo.findById(productId);
  if (!product) throw new NotFoundError('Product not found');
  
  const review = await productsRepo.addReview(productId, userId, rating, comment);
  await productsRepo.updateProductRating(productId);
  return review;
};

const getReviews = async (productId) => {
  const product = await productsRepo.findById(productId);
  if (!product) throw new NotFoundError('Product not found');
  return productsRepo.getReviews(productId);
};

module.exports = { getAll, getById, create, update, remove, addReview, getReviews };
