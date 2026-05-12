const express = require("express");

const controller = require("../controllers/budgetController");

const validateMongoId = require("../middleware/validateMongoId");
const authenticateWithJwt = require("../middleware/authenticateWithJwt");
const validatePaginateQueryParams = require("../middleware/validatePaginateQueryParams");

const router = express.Router();

// List all + create budget — protected routes
router.route("/")
  .all(authenticateWithJwt)
  .get(validatePaginateQueryParams, controller.list)
  .post(controller.create);

// Single budget routes — protected
router.route("/:id")
  .all(authenticateWithJwt)
  .all(validateMongoId("id"))
  .get(controller.detail)
  .put(controller.update)
  .delete(controller.delete);

module.exports = router;
