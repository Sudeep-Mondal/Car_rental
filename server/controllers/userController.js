import jwt from "jsonwebtoken"
import User from "../models/User.js"
import bcrypt from 'bcrypt'
import Car from "../models/Cars.js"


//generate token
const generateToken = (userId)=>{
    const paylord = userId
    return jwt.sign(paylord, process.env.JWT_SECRET)
}

//register user
export const registerUser = async (req, res)=> {
    try {
        const {name, email, password} = req.body

        if(!name || !email || !password || password.length < 8){
            return res.json({success: false, message: 'Fill all the fileds'})
        }

        const userExists = await User.findOne({email})

        if(userExists){
            return res.json({success: false, message: 'User already exists'})
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        const user = await User.create({name, email, password: hashedPassword})

        const token = generateToken(user._id.toString())
        res.json({success: true, token})

    } catch (error) {
        console.log(error.message)
        res.json({success: false, message: error.message})
    }
}


//user login

export const loginUser = async (req, res) =>{
    try {
        const {email, password} = req.body

        const user = await User.findOne({email})
        if(!user){
            return res.json({success: false, message: 'User not found'})
        }

        const isMatch = await bcrypt.compare(password, user.password)
        if(!isMatch){
            return res.json({success: false, message: 'Invalid Credentials'})
        }

        const token = generateToken(user._id.toString())
        res.json({success: true, token})

    } catch (error) {
        console.log(error.message)
        res.json({success: false, message: error.message})
    }
}

//get user data

export const getUserData = async (req, res)=>{
    try {
        const user = await User.findById(req.user.id).select('-password');

        res.json({
            success: true,
            user
        });
    } catch (error) {
        res.json({
            success: false,
            message: error.message
        });
    }
}

//get all cars

export const getCars = async (req, res)=>{
    try {
        const cars = await Car.find({isAvailable: true});
        res.json({success: true, cars})
    } catch (error) {
        console.log(error.message)
        res.json({success: false, message: error.message})
    }
}
