const { body } = require("express-validator");

const createFileValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("File name is required")
    .isLength({ max: 100 })
    .withMessage("File name cannot exceed 100 characters"),

  body("language")
    .notEmpty()
    .withMessage("Language is required")
    .isIn([
      "javascript",
      "typescript",
      "python",
      "java",
      "cpp",
      "c",
      "html",
      "css",
      "json",
    ])
    .withMessage("Invalid programming language"),

  body("content")
    .optional()
    .isString()
    .withMessage("Content must be a string"),
];

module.exports = {
  createFileValidation,
};