import express from "express"
import isAuth from "../middleware/isAuth.js"
import { generateChapterQuiz, generateNotes } from "../controllers/generate.controller.js"
import { deleteNotes, getMyNotes, getSingleNotes } from "../controllers/notes.controller.js"



const notesRouter = express.Router()


notesRouter.post("/generate-notes",isAuth,generateNotes)
notesRouter.post("/:id/generate-quiz", isAuth, generateChapterQuiz)
notesRouter.get("/getnotes", isAuth,getMyNotes)
notesRouter.get("/:id" , isAuth , getSingleNotes)
notesRouter.delete("/:id", isAuth, deleteNotes)

export default notesRouter