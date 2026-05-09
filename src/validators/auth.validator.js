const isString = (v) => typeof v === 'string';

export const validateRegisterBody = (req, res, next) => {
  const { username, password, name } = req.body ?? {};
  const errors = [];
  if (!isString(username) || username.length < 3 || username.length > 30)
    errors.push('username must be between 3 and 30 characters');
  if (!isString(password) || password.length < 6)
    errors.push('password must be at least 6 characters');
  if (!isString(name) || name.length < 2)
    errors.push('name must be at least 2 characters');
  if (errors.length) return res.status(422).json({ error: errors.join('; ') });
  next();
};

export const validateLoginBody = (req, res, next) => {
  const { username, password } = req.body ?? {};
  const errors = [];
  if (!isString(username) || !username) errors.push('username is required');
  if (!isString(password) || !password) errors.push('password is required');
  if (errors.length) return res.status(422).json({ error: errors.join('; ') });
  next();
};
