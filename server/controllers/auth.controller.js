import UserModel from "../models/user.model.js"
import { getToken } from "../utils/token.js"
import crypto from "crypto"

const hashPassword = (password) => {
    const salt = crypto.randomBytes(16).toString("hex");
    const derived = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
    return `${salt}:${derived}`;
};

const verifyPassword = (password, storedHash) => {
    if (!storedHash || !storedHash.includes(":")) return false;
    const [salt, originalHash] = storedHash.split(":");
    const derived = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
    return crypto.timingSafeEqual(Buffer.from(derived, "hex"), Buffer.from(originalHash, "hex"));
};

const setAuthCookie = (res, token) => {
    const isProd = process.env.NODE_ENV === "production";
    res.cookie("token", token, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000
    });
};


export const googleAuth = async (req,res) => {
    try {
        
        const {name , email} = req.body
        let user = await UserModel.findOne({email})
        if(!user){
            user = await UserModel.create({
                name , email, authProvider:"google"
            })
        }
        let token = await getToken(user._id)
        setAuthCookie(res, token)
        return res.status(200).json(user)
    } catch (error) {
        return res.status(500).json({message:`googleSignup Error  ${error}`})
    }
    
}

export const logOut = async (req,res) => {
    try {
        const isProd = process.env.NODE_ENV === "production";
        await res.clearCookie("token", {
            httpOnly: true,
            secure: isProd,
            sameSite: isProd ? "none" : "lax",
        })
         return res.status(200).json({message:"LogOut Successfully"})
    } catch (error) {
        return res.status(500).json({message:`Logout Error  ${error}`})
    }
}

export const signUpWithEmail = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: "Name, email and password are required" });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        const existingUser = await UserModel.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists. Please login." });
        }

        const user = await UserModel.create({
            name,
            email,
            passwordHash: hashPassword(password),
            authProvider: "email"
        });

        const token = await getToken(user._id);
        setAuthCookie(res, token);
        return res.status(201).json(user);
    } catch (error) {
        return res.status(500).json({ message: `email signup error ${error}` });
    }
};

export const loginWithEmail = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const user = await UserModel.findOne({ email });
        if (!user || user.authProvider !== "email") {
            return res.status(404).json({ message: "Email account not found" });
        }
        if (!verifyPassword(password, user.passwordHash)) {
            return res.status(401).json({ message: "Invalid password" });
        }

        const token = await getToken(user._id);
        setAuthCookie(res, token);
        return res.status(200).json(user);
    } catch (error) {
        return res.status(500).json({ message: `email login error ${error}` });
    }
};