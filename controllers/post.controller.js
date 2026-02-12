const ImageKit = require("@imagekit/nodejs");
const { toFile } = require("@imagekit/nodejs");

var imagekit = new ImageKit({
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
    urlEndpoint: "https://ik.imagekit.io/m0no8ccps"
})

async function createPost(req, res) {
    const file = await imagekit.files.upload({
        file: await toFile(Buffer.from(req.file.buffer), req.file.originalname),
        fileName: req.file.originalname
    })
    res.send(file);
}

module.exports = {
    createPost
}