const mongoose = require('mongoose');

const connectMongoDB = async () => {
    try{
        const response = await mongoose.connect(process.env.DB_URL);
        if(response)
            console.log("DB connected succefully!");
        else 
            console.error("Something went wrong while connecting DB!");
    } catch (e) {
        console.error(error);

    }
}

module.exports = connectMongoDB;