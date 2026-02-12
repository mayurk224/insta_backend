const { default: mongoose } = require("mongoose");

const postSchema = mongoose.Schema({
    caption: {
        type: String,
        required: [true, "Content is required"]
    },
    // author: {
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: "users",
    //     required: [true, "Author is required"]
    // },
    // createdAt: {
    //     type: Date,
    //     default: Date.now
    // },
    imgUrl:{
        type: String,
        required: [true, "Post image is required"]
    }
})

const postModel = mongoose.model("posts", postSchema)

module.exports = postModel;