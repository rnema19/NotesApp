const express = require("express");
const { authenticateUser } = require("../lib/middleware");
const router = express.Router();
const {getTopPriorityNotes,getAboutFeature,getOpenApiJson} = require("../controller/feature")

router.get("/priority", authenticateUser, getTopPriorityNotes);
router.get("/about", getAboutFeature);
router.get("/openapi.json", getOpenApiJson);

module.exports = router;
