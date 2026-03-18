'use strict';
const usersRepo = require('./users.repository');
const { NotFoundError, ForbiddenError } = require('../../utils/errors');

const getMe = async (userId) => {
  const user = await usersRepo.findById(userId);
  if (!user) throw new NotFoundError('User not found');
  return user;
};

const updateMe = async (userId, data) => {
  const allowed = {};
  if (data.name) allowed.name = data.name;
  const user = await usersRepo.updateById(userId, allowed);
  if (!user) throw new NotFoundError('User not found');
  return user;
};

const getAllUsers = async (pagination) => {
  return usersRepo.findAll(pagination);
};

const getUserById = async (id) => {
  const user = await usersRepo.findById(id);
  if (!user) throw new NotFoundError('User not found');
  return user;
};

const deleteUser = async (requesterId, targetId) => {
  if (requesterId === targetId) throw new ForbiddenError('Cannot delete your own account');
  const user = await usersRepo.findById(targetId);
  if (!user) throw new NotFoundError('User not found');
  await usersRepo.softDelete(targetId);
};

module.exports = { getMe, updateMe, getAllUsers, getUserById, deleteUser };
