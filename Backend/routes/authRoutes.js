const express = require('express');
const { getAllUsers } = require('../controller/authController');
const routes = express.Router();

// routes.post("/register", );
// routes.post("/login", )
console.log("user")
routes.post("/getAllUsers", getAllUsers)

module.exports = routes;