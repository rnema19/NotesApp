const express = require("express");
const { postRegister, postLogin } = require("../controller/user");

const router = express.Router();

router.post("/register", postRegister);
router.post("/login", postLogin);

module.exports = router;
