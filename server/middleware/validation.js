// Server-side request validation. Each validator is an Express middleware that
// responds with 400 and a generic message on invalid input, and replaces the
// relevant parts of req.body with a cleaned copy (unknown fields are dropped).

import mongoose from 'mongoose';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME_PATTERN = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
const COLOR_PATTERN = /^#[0-9a-fA-F]{3,8}$/;

const isString = (v, max = 200) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const bad = (res, message) => res.status(400).json({ message });

// ---- Auth -----------------------------------------------------------------

export const validateRegister = (req, res, next) => {
  const { fullName, email, password } = req.body || {};
  if (!isString(fullName, 100)) return bad(res, 'Please provide a valid full name (max 100 characters)');
  if (!isString(email, 254) || !EMAIL_PATTERN.test(email.trim())) return bad(res, 'Please provide a valid email address');
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    return bad(res, 'Password must be between 8 and 128 characters');
  }
  req.body = { fullName: fullName.trim(), email: email.trim().toLowerCase(), password };
  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};
  if (!isString(email, 254) || typeof password !== 'string' || password.length === 0 || password.length > 128) {
    return bad(res, 'Please provide email and password');
  }
  req.body = { email: email.trim().toLowerCase(), password };
  next();
};

export const validateProfileUpdate = (req, res, next) => {
  const { fullName } = req.body || {};
  if (fullName !== undefined && !isString(fullName, 100)) return bad(res, 'Please provide a valid full name (max 100 characters)');
  req.body = fullName === undefined ? {} : { fullName: fullName.trim() };
  next();
};

export const validateEmailBody = (req, res, next) => {
  const { email } = req.body || {};
  if (!isString(email, 254) || !EMAIL_PATTERN.test(email.trim())) {
    return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
  }
  req.body = { email: email.trim().toLowerCase() };
  next();
};

// ---- Timezone configurations ---------------------------------------------

const TZ_TEXT_FIELDS = ['name', 'city', 'country', 'identifier', 'offset'];

const cleanTimezone = (tz) => {
  if (!tz || typeof tz !== 'object' || Array.isArray(tz)) return null;
  const out = {};
  for (const f of TZ_TEXT_FIELDS) {
    if (!isString(tz[f], 100)) return null;
    out[f] = tz[f].trim();
  }
  // Invalid or missing working hours are dropped here; the route falls back to defaults.
  for (const f of ['workingHoursStart', 'workingHoursEnd']) {
    if (typeof tz[f] === 'string' && TIME_PATTERN.test(tz[f])) out[f] = tz[f];
  }
  if (typeof tz.color === 'string' && tz.color.length <= 20) out.color = tz.color;
  return out;
};

export const validateConfigBody = ({ partial }) => (req, res, next) => {
  const { name, timezones, isDefault } = req.body || {};
  const clean = {};

  if (name !== undefined || !partial) {
    if (!isString(name, 100)) return bad(res, 'Please provide a valid configuration name (max 100 characters)');
    clean.name = name.trim();
  }
  if (timezones !== undefined || !partial) {
    if (!Array.isArray(timezones) || timezones.length === 0 || timezones.length > 50) {
      return bad(res, 'Please provide between 1 and 50 timezones');
    }
    const cleaned = timezones.map(cleanTimezone);
    if (cleaned.some((t) => t === null)) return bad(res, 'Invalid timezone data');
    clean.timezones = cleaned;
  }
  if (isDefault !== undefined) {
    if (typeof isDefault !== 'boolean') return bad(res, 'isDefault must be a boolean');
    clean.isDefault = isDefault;
  }
  req.body = clean;
  next();
};

// ---- Meetings --------------------------------------------------------------

const validDate = (v) => typeof v === 'string' && v.length <= 40 && !Number.isNaN(Date.parse(v));

export const validateMeetingBody = ({ partial }) => (req, res, next) => {
  const { title, startDateTime, endDateTime, color, timezoneConfig } = req.body || {};
  const clean = {};

  if (title !== undefined || !partial) {
    if (!isString(title, 200)) return bad(res, 'Please provide a valid meeting title (max 200 characters)');
    clean.title = title.trim();
  }
  for (const [key, value] of [['startDateTime', startDateTime], ['endDateTime', endDateTime]]) {
    if (value !== undefined || !partial) {
      if (!validDate(value)) return bad(res, `Please provide a valid ${key}`);
      clean[key] = value;
    }
  }
  if (color !== undefined) {
    if (typeof color !== 'string' || !COLOR_PATTERN.test(color)) return bad(res, 'Invalid color');
    clean.color = color;
  }
  if (!partial) {
    if (typeof timezoneConfig !== 'string' || !mongoose.Types.ObjectId.isValid(timezoneConfig) || timezoneConfig.length !== 24) {
      return bad(res, 'Invalid timezone configuration id');
    }
    clean.timezoneConfig = timezoneConfig;
  }
  req.body = clean;
  next();
};

// ---- Settings --------------------------------------------------------------

export const validateSettingsBody = (req, res, next) => {
  const b = req.body || {};
  const clean = {};

  if (b.theme !== undefined) {
    if (!['light', 'dark', 'system'].includes(b.theme)) return bad(res, 'Invalid theme');
    clean.theme = b.theme;
  }
  if (b.timeFormat !== undefined) {
    if (!['12h', '24h'].includes(b.timeFormat)) return bad(res, 'Invalid time format');
    clean.timeFormat = b.timeFormat;
  }
  for (const f of ['defaultWorkingHoursStart', 'defaultWorkingHoursEnd']) {
    if (b[f] !== undefined) {
      if (typeof b[f] !== 'string' || !TIME_PATTERN.test(b[f])) return bad(res, `Invalid ${f}`);
      clean[f] = b[f];
    }
  }
  for (const f of ['showWeekends', 'notifications']) {
    if (b[f] !== undefined) {
      if (typeof b[f] !== 'boolean') return bad(res, `${f} must be a boolean`);
      clean[f] = b[f];
    }
  }
  if (b.weekendDays !== undefined) {
    const d = b.weekendDays;
    if (!Array.isArray(d) || d.length > 7 || d.some((n) => !Number.isInteger(n) || n < 0 || n > 6)) {
      return bad(res, 'Invalid weekendDays');
    }
    clean.weekendDays = d;
  }
  req.body = clean;
  next();
};
