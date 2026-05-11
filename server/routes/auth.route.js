import express from "express"
import { googleAuth, logOut, loginWithEmail, signUpWithEmail } from "../controllers/auth.controller.js"

const authRouter = express.Router()

authRouter.post("/google" , googleAuth)
authRouter.post("/signup-email", signUpWithEmail)
authRouter.post("/login-email", loginWithEmail)
authRouter.get("/logout" , logOut)
export default authRouter