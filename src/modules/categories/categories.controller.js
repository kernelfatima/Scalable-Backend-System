'use strict';
const catService = require('./categories.service');
const apiResponse = require('../../utils/apiResponse');

const getAll = async (req, res, next) => {
  try { apiResponse.success(res, await catService.getAll()); } catch (e) { next(e); }
};
const getById = async (req, res, next) => {
  try { apiResponse.success(res, await catService.getById(req.params.id)); } catch (e) { next(e); }
};
const create = async (req, res, next) => {
  try { apiResponse.created(res, await catService.create(req.body), 'Category created'); } catch (e) { next(e); }
};
const update = async (req, res, next) => {
  try { apiResponse.success(res, await catService.update(req.params.id, req.body), 'Category updated'); } catch (e) { next(e); }
};
const remove = async (req, res, next) => {
  try { await catService.remove(req.params.id); apiResponse.success(res, null, 'Category deleted'); } catch (e) { next(e); }
};

module.exports = { getAll, getById, create, update, remove };
