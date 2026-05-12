const express = require("express");

const controller = require("../controllers/expenseController");

const validateMongoId = require("../middleware/validateMongoId");
const authenticateWithJwt = require("../middleware/authenticateWithJwt");
const validatePaginateQueryParams = require("../middleware/validatePaginateQueryParams");

const router = express.Router();

// List all and create expense — protected routes
router.route("/")
  .all(authenticateWithJwt)
  .get(validatePaginateQueryParams, controller.list)
  .post(controller.create);

// Get single expense — protected route
router.route("/:id")
  .all(authenticateWithJwt)
  .all(validateMongoId("id"))
  .get(controller.detail);

// Update/delete expense — protected routes
router.route("/:id")
  .all(authenticateWithJwt)
  .all(validateMongoId("id"))
  .put(controller.update)
  .delete(controller.delete);

module.exports = router;
