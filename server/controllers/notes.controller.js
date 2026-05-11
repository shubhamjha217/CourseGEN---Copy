import Notes from "../models/notes.model.js"
import UserModel from "../models/user.model.js"


export const getMyNotes = async (req, res) => {
    try {
        const notes = await Notes.find({ user: req.userId })
            .select("topic classLevel examType content updatedAt createdAt")
            .sort({ createdAt: -1 })
        if (!notes) {
            return res.status(404).json({
                error: "Notes not found"
            });
        }

        return res.status(200).json(notes)
    } catch (error) {
        return res.status(500).json({ message: `getCurrentUser notes error  ${error}` })
    }
}

export const getSingleNotes = async (req, res) => {
    try {
        const notes = await Notes.findOne({
            _id: req.params.id,
            user: req.userId
        })
        if (!notes) {
            return res.status(404).json({
                error: "Notes not found"
            });
        }
        return res.json({
      content: notes.content,
      topic: notes.topic,
      createdAt: notes.createdAt
    });
    } catch (error) {
 return res.status(500).json({ message: `getSingle notes error  ${error}` })
    }
}

export const deleteNotes = async (req, res) => {
    try {
        const note = await Notes.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        })

        if (!note) {
            return res.status(404).json({
                error: "Notes not found"
            });
        }

        await UserModel.findByIdAndUpdate(
            req.userId,
            { $pull: { notes: note._id } }
        )

        return res.status(200).json({
            message: "Course deleted successfully",
            deletedId: note._id
        })
    } catch (error) {
        return res.status(500).json({ message: `delete notes error ${error}` })
    }
}