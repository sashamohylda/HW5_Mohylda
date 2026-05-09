const isString = (v) => typeof v === 'string';
const isPositiveNumber = (v) => typeof v === 'number' && v > 0;

export const validateCreateAnnouncement = (req, res, next) => {
  const { title, description, price } = req.body ?? {};
  const errors = [];
  if (!isString(title) || title.length < 2 || title.length > 100)
    errors.push('title must be between 2 and 100 characters');
  if (!isString(description) || description.length < 10)
    errors.push('description must be at least 10 characters');
  if (!isPositiveNumber(Number(price)))
    errors.push('price must be a positive number');
  if (errors.length) return res.status(422).json({ error: errors.join('; ') });
  next();
};

export const validateUpdateAnnouncement = (req, res, next) => {
  const { title, description, price } = req.body ?? {};
  const errors = [];
  let hasField = false;
  if (title !== undefined) {
    hasField = true;
    if (!isString(title) || title.length < 2 || title.length > 100)
      errors.push('title must be between 2 and 100 characters');
  }
  if (description !== undefined) {
    hasField = true;
    if (!isString(description) || description.length < 10)
      errors.push('description must be at least 10 characters');
  }
  if (price !== undefined) {
    hasField = true;
    if (!isPositiveNumber(Number(price)))
      errors.push('price must be a positive number');
  }
  if (!hasField && !req.file) return res.status(422).json({ error: 'At least one field required' });
  if (errors.length) return res.status(422).json({ error: errors.join('; ') });
  next();
};
