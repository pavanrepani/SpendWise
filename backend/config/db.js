const mongoose = require("mongoose");
const ConnectDB = async()=>{
    try{
        await mongoose.connect("mongodb://127.0.0.1:27017/spendwise");
        console.log("mongoBD connected succesfully");
    }catch(error){
        console.log("mongoDB connection failed:",error.message);
        process.exit(1);
    }
};
module.exports = ConnectDB;