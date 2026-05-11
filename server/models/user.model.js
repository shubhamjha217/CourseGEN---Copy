import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        unique:true,
        required:true
    },
    authProvider: {
        type: String,
        enum: ["google", "email"],
        default: "google"
    },
    credits:{
        type:Number,
        default:100,
        min:0
    },
    isCreditAvailable:{
        type:Boolean,
        default:true
    },
    notes:{
        type:[mongoose.Schema.Types.ObjectId],
        ref:"Notes",
        default:[]

    },
    badges: {
        type: [String],
        default: []
    },
    passwordHash: {
        type: String,
        default: ""
    }

},{timestamps:true})

const UserModel = mongoose.model("UserModel" , userSchema)

export default UserModel