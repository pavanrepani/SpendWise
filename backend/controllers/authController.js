const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const registerUser = async (req,res)=>{
    try{
        const {name,email,password} = req.body;

        if(!name || !email || !password){
            return res.status(400).json({
                message:"All fields are required"
            });
        }
        
        const existingUser = await User.findOne({email});

        if(existingUser){
            return res.status(409).json({
                message:"Email already registered"
            });
        }

        const hashPassword = await bcrypt.hash(password,10);

        const newUser = await User.create({
            name,
            email,
            password:hashPassword
        });

        return res.status(201).json({
            message:"User registered succesfully",
            user:{
                id:newUser._id,
                name:newUser.name,
                email:newUser.email
            }
        });
    }catch(error){
        if(error.code==11000){
            return res.status(409).json({
                message:"Email already registered"
            });
        }

        return res.status(500).json({
            message:"Registration failed"
        });
    }   
};

const loginUser = async (req,res)=>{
    try{
        const {email,password} = req.body;

        if(!email || !password){
            res.status(400).json({
                message:"Email and paasword are required"
            });
        }

        const user = await User.findOne({
            email:email.trim().toLowerCase()
        });

        if(!user){
            res.status(401).json({
                message:"Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(password,user.password);

        if(!isMatch){
            return res.status(401).json({
                message:"Invalid email or password"
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(201).json({
            message:"Login Successful",
            token,
            user:{
                id:user._id,
                name:user.name,
                email:user.email
            }
        });
    }catch (error) {
        console.error("LOGIN ERROR:", error);
    
        return res.status(500).json({
            message: "Login failed"
        });
    }
};

module.exports = {registerUser,loginUser};
