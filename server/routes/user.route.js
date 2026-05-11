import express from "express"
import isAuth from "../middleware/isAuth.js"
import { getCurrentUser, updateUserBadges } from "../controllers/user.controller.js"


const userRouter = express.Router()


userRouter.get("/currentuser",isAuth,getCurrentUser)
userRouter.post("/badges", isAuth, updateUserBadges)

export default userRouter