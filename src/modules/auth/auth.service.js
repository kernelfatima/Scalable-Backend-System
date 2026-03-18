'use strict';
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../../config/env');
const authRepo = require('./auth.repository');
const { ConflictError, UnauthorizedError } = require('../../utils/errors');

const SALT_ROUNDS = 12;

const signAccessToken = (user) =>
  jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    config.jwt.secret,
    { expiresIn: config.jwt.accessExpires },
  );

const signRefreshToken = (userId) =>
  jwt.sign({ sub: userId }, config.jwt.secret, { expiresIn: config.jwt.refreshExpires });

const getRefreshExpiry = () => {
  const days = parseInt(config.jwt.refreshExpires, 10) || 7;
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
};

const register = async ({ name, email, password }) => {
  const existing = await authRepo.findByEmail(email);
  if (existing) throw new ConflictError('An account with this email already exists');

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await authRepo.createUser({ name, email, passwordHash });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user.id);
  await authRepo.saveRefreshToken(user.id, refreshToken, getRefreshExpiry());

  return { user, accessToken, refreshToken };
};

const login = async ({ email, password }) => {
  const user = await authRepo.findByEmail(email);
  if (!user) throw new UnauthorizedError('Invalid email or password');
  if (!user.is_active) throw new UnauthorizedError('Account is disabled');

  const isValid = await bcrypt.compare(password, user.password_hash);
  if (!isValid) throw new UnauthorizedError('Invalid email or password');

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user.id);
  await authRepo.saveRefreshToken(user.id, refreshToken, getRefreshExpiry());

  const { password_hash, ...safeUser } = user;
  return { user: safeUser, accessToken, refreshToken };
};

const refresh = async (token) => {
  const stored = await authRepo.findRefreshToken(token);
  if (!stored) throw new UnauthorizedError('Invalid or expired refresh token');
  if (!stored.is_active) throw new UnauthorizedError('Account is disabled');

  await authRepo.deleteRefreshToken(token);

  const user = { id: stored.user_id, email: stored.email, role: stored.role };
  const newAccessToken = signAccessToken(user);
  const newRefreshToken = signRefreshToken(user.id);
  await authRepo.saveRefreshToken(user.id, newRefreshToken, getRefreshExpiry());

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

const logout = async (token) => {
  await authRepo.deleteRefreshToken(token);
};

module.exports = { register, login, refresh, logout };
