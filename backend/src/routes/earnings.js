const express = require("express");

const controller = require("../controllers/earningController");

const validateMongoId = require("../middleware/validateMongoId");
const authenticateWithJwt = require("../middleware/authenticateWithJwt");

const router = express.Router();

// List all and create earning — protected routes
router.route("/")
  .all(authenticateWithJwt)
  .get(controller.list)
  .post(controller.create);

// Get single earning — protected route
router.route("/:id")
  .all(authenticateWithJwt)
  .all(validateMongoId("id"))
  .get(controller.detail);

// Update/delete earning — protected routes
router.route("/:id")
  .all(authenticateWithJwt)
  .all(validateMongoId("id"))
  .put(controller.update)
  .delete(controller.delete);

module.exports = router;
