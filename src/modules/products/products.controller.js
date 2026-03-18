'use strict';
const productsService = require('./products.service');
const apiResponse = require('../../utils/apiResponse');
const { getPagination } = require('../../utils/pagination');

const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { categoryId, search, minPrice, maxPrice, sortBy, sortOrder } = req.query;
    const { rows, total } = await productsService.getAll({ limit, offset, categoryId, search, minPrice, maxPrice, sortBy, sortOrder });
    apiResponse.paginated(res, rows, total, page, limit);
  } catch (err) { next(err); }
};

const getById = async (req, res, next) => {
  try {
    const product = await productsService.getById(req.params.id);
    apiResponse.success(res, product);
  } catch (err) { next(err); }
};

const create = async (req, res, next) => {
  try {
    const product = await productsService.create(req.body);
    apiResponse.created(res, product, 'Product created');
  } catch (err) { next(err); }
};

const update = async (req, res, next) => {
  try {
    const product = await productsService.update(req.params.id, req.body);
    apiResponse.success(res, product, 'Product updated');
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    await productsService.remove(req.params.id);
    apiResponse.success(res, null, 'Product deleted');
  } catch (err) { next(err); }
};

const addReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const review = await productsService.addReview(req.params.id, req.user.id, rating, comment);
    apiResponse.created(res, review, 'Review added successfully');
  } catch (err) { next(err); }
};

const getReviews = async (req, res, next) => {
  try {
    const reviews = await productsService.getReviews(req.params.id);
    apiResponse.success(res, reviews);
  } catch (err) { next(err); }
};

module.exports = { getAll, getById, create, update, remove, addReview, getReviews };
