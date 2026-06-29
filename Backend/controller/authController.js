const User = require('../models/User')

exports.getAllUsers = async (req, res, next) => {
    try {
        const users = await User.find();
        res.status(200).json(users);
    } catch(e) {
        console.error(e);
        res.status(400).json({message: "something went wrong!", e})
    }
}