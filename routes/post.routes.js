const express = require('express');
const { createPost } = require('../controllers/post.controller');
const postRouter = express.Router();
const multer = require("multer");
const storage = multer.memoryStorage()
const upload = multer({ storage: storage })

postRouter.post("/", upload.single("image"), createPost)

module.exports = postRouter;