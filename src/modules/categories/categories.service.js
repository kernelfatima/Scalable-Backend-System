'use strict';
const catRepo = require('./categories.repository');
const { NotFoundError, ConflictError } = require('../../utils/errors');

const slugify = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const getAll = () => catRepo.findAll();

const getById = async (id) => {
  const cat = await catRepo.findById(id);
  if (!cat) throw new NotFoundError('Category not found');
  return cat;
};

const create = async ({ name }) => {
  const slug = slugify(name);
  const existing = await catRepo.findBySlug(slug);
  if (existing) throw new ConflictError('A category with this name already exists');
  return catRepo.create({ name, slug });
};

const update = async (id, { name }) => {
  const cat = await catRepo.findById(id);
  if (!cat) throw new NotFoundError('Category not found');
  const fields = {};
  if (name) { fields.name = name; fields.slug = slugify(name); }
  return catRepo.updateById(id, fields);
};

const remove = async (id) => {
  const cat = await catRepo.findById(id);
  if (!cat) throw new NotFoundError('Category not found');
  await catRepo.deleteById(id);
};

module.exports = { getAll, getById, create, update, remove };
