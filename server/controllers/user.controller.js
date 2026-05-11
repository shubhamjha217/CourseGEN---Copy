import UserModel from "../models/user.model.js"

export const getCurrentUser = async (req,res) => {
    try {
        const userId = req.userId
        const user = await UserModel.findById(userId)
        if(!user){
            return res.status(404).json({message:"Current User is not found"})
        }
        return res.status(200).json(user)
    } catch (error) {
         return res.status(500).json({message:`getCurrentUser error  ${error}`})
        
    }
}

export const updateUserBadges = async (req, res) => {
    try {
        const { badges } = req.body;
        if (!Array.isArray(badges)) {
            return res.status(400).json({ message: "badges must be an array" });
        }

        const sanitizedBadges = badges
            .filter((badge) => typeof badge === "string" && badge.trim().length > 0)
            .map((badge) => badge.trim());

        const updatedUser = await UserModel.findByIdAndUpdate(
            req.userId,
            { $addToSet: { badges: { $each: sanitizedBadges } } },
            { new: true }
        );

        if (!updatedUser) {
            return res.status(404).json({ message: "Current User is not found" });
        }

        return res.status(200).json({ badges: updatedUser.badges });
    } catch (error) {
        return res.status(500).json({ message: `updateUserBadges error ${error}` });
    }
};