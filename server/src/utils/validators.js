import AppError from "./AppError.js";

export const validateId = (value, field = "ID") => {
  const id = Number(value);

  if (
    !["string", "number"].includes(typeof value) ||
    !/^\d+$/.test(String(value)) ||
    !Number.isSafeInteger(id) ||
    id < 1 ||
    id > 4294967295
  ) {
    throw new AppError(`Invalid ${field}`, 400);
  }

  return id;
};

export const validateRequiredString = (value, field, maxLength) => {
  if (typeof value !== "string" || !value.trim()) {
    throw new AppError(`${field} is required`, 400);
  }

  const normalized = value.trim();

  if (normalized.length > maxLength) {
    throw new AppError(`${field} cannot exceed ${maxLength} characters`, 400);
  }

  return normalized;
};

export const validateOptionalString = (value, field, maxLength) => {
  if (value == null || value === "") {
    return null;
  }

  if (typeof value !== "string") {
    throw new AppError(`${field} must be a string`, 400);
  }

  const normalized = value.trim();

  if (normalized.length > maxLength) {
    throw new AppError(`${field} cannot exceed ${maxLength} characters`, 400);
  }

  return normalized || null;
};

export const validateMoney = (value, field) => {
  if (!["number", "string"].includes(typeof value)) {
    throw new AppError(`${field} must be a valid amount`, 400);
  }

  const normalized = String(value).trim();

  // DECIMAL(12,2):
  // Maximum 10 integer digits and 2 decimals
  const pattern = /^\d{1,10}(\.\d{1,2})?$/;

  if (!pattern.test(normalized)) {
    throw new AppError(
      `${field} must be a non-negative amount with up to 2 decimal places`,
      400,
    );
  }

  const [integer, decimals = ""] = normalized.split(".");

  return `${integer}.${decimals.padEnd(2, "0")}`;
};

export const validateImageUrl = (value) => {
  const imageUrl = validateOptionalString(value, "Image URL", 500);

  if (!imageUrl) return null;

  try {
    const url = new URL(imageUrl);

    if (!["http:", "https:"].includes(url.protocol)) {
      throw new Error("Invalid protocol");
    }

    if (url.username || url.password) {
      throw new Error("Invalid credentials");
    }

    return imageUrl;
  } catch {
    throw new AppError("Image URL must be a valid HTTP or HTTPS URL", 400);
  }
};

export const validatePagination = (query) => {
  const rawPage = query.page ?? "1";
  const rawLimit = query.limit ?? "10";

  const page = Number(rawPage);
  const limit = Number(rawLimit);

  if (
    typeof rawPage !== "string" ||
    !/^\d+$/.test(rawPage) ||
    !Number.isSafeInteger(page) ||
    page < 1
  ) {
    throw new AppError("Invalid page number", 400);
  }

  if (
    typeof rawLimit !== "string" ||
    !/^\d+$/.test(rawLimit) ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    throw new AppError("Limit must be between 1 and 100", 400);
  }

  const offset = (page - 1) * limit;

  if (!Number.isSafeInteger(offset)) {
    throw new AppError("Invalid pagination offset", 400);
  }

  return { page, limit, offset };
};

export const validateNonNegativeInteger = (
  value,
  field = "Value",
  max = 2147483647,
) => {
  if (typeof value !== "string" && typeof value !== "number") {
    throw new AppError(`${field} must be a non-negative integer`, 400);
  }

  const normalized = String(value).trim();

  if (!/^\d+$/.test(normalized)) {
    throw new AppError(`${field} must be a non-negative integer`, 400);
  }

  const number = Number(normalized);

  if (!Number.isSafeInteger(number) || number < 0 || number > max) {
    throw new AppError(`${field} must be between 0 and ${max}`, 400);
  }

  return number;
};
