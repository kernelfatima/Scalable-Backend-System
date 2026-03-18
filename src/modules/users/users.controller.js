'use strict';
const usersService = require('./users.service');
const apiResponse = require('../../utils/apiResponse');
const { getPagination } = require('../../utils/pagination');

const getMe = async (req, res, next) => {
  try {
    const user = await usersService.getMe(req.user.id);
    apiResponse.success(res, user);
  } catch (err) { next(err); }
};

const updateMe = async (req, res, next) => {
  try {
    const user = await usersService.updateMe(req.user.id, req.body);
    apiResponse.success(res, user, 'Profile updated');
  } catch (err) { next(err); }
};

const getAllUsers = async (req, res, next) => {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const { rows, total } = await usersService.getAllUsers({ limit, offset });
    apiResponse.paginated(res, rows, total, page, limit);
  } catch (err) { next(err); }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await usersService.getUserById(req.params.id);
    apiResponse.success(res, user);
  } catch (err) { next(err); }
};

const deleteUser = async (req, res, next) => {
  try {
    await usersService.deleteUser(req.user.id, req.params.id);
    apiResponse.success(res, null, 'User deleted');
  } catch (err) { next(err); }
};

module.exports = { getMe, updateMe, getAllUsers, getUserById, deleteUser };
