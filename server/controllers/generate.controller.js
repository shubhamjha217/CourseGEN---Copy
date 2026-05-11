import Notes from "../models/notes.model.js"
import UserModel from "../models/user.model.js"
import { generateGeminiResponse } from "../services/gemini.services.js"
import { buildChapterQuizPrompt, buildPrompt } from "../utils/promptBuilder.js"

export const generateNotes = async (req, res) => {
    try {
        const {
            topic,
            classLevel,
            difficulty,
            chapterCount,
            examType,
            revisionMode = false,
            includeDiagram = false,
            includeChart = false
        } = req.body;
        if (!topic) {
            return res.status(400).json({ message: "Topic is required" })
        }
        const user = await UserModel.findById(req.userId)
        if (!user) {
            return res.status(400).json({ message: "user is not found" })
        }

        if (user.credits < 10) {
            user.isCreditAvailable = false
            await user.save()
            return res.status(403).json({
                message: "Insufficient credits"
            });
        }

        const prompt = buildPrompt({
            topic,
            classLevel: classLevel || difficulty,
            difficulty: difficulty || classLevel,
            chapterCount,
            examType
        })


        const aiResponse = await generateGeminiResponse(prompt)
   

        const notes = await Notes.create({
            user: user._id,
            topic,
            classLevel,
            examType,
            revisionMode,
            includeDiagram,
            includeChart,
            content: aiResponse


        })


        user.credits -= 10;
        if (user.credits <= 0) user.isCreditAvailable = false;

        if (!Array.isArray(user.notes)) {
            user.notes = [];
        }

        user.notes.push(notes._id);

        await user.save();

        return res.status(200).json({
            data: aiResponse,
      noteId: notes._id,
      creditsLeft: user.credits
        })




    } catch (error) {
        console.error(error);
    res.status(500).json({
      error: "AI generation failed",
      message: error.message
    });

    }
}

export const generateChapterQuiz = async (req, res) => {
    try {
        const { id } = req.params;
        const { chapterTitle } = req.body;

        if (!chapterTitle) {
            return res.status(400).json({ message: "chapterTitle is required" });
        }

        const note = await Notes.findOne({ _id: id, user: req.userId });
        if (!note) {
            return res.status(404).json({ message: "Course not found" });
        }

        const user = await UserModel.findById(req.userId);
        if (!user) {
            return res.status(400).json({ message: "User not found" });
        }

        if (user.credits < 5) {
            return res.status(403).json({ message: "Insufficient credits for quiz generation" });
        }

        const chapters = note?.content?.chapters;
        if (!Array.isArray(chapters)) {
            return res.status(400).json({ message: "Invalid course structure" });
        }

        const chapterIndex = chapters.findIndex((chapter) => chapter.title === chapterTitle);
        if (chapterIndex === -1) {
            return res.status(404).json({ message: "Chapter not found in course" });
        }

        const chapter = chapters[chapterIndex];
        const prompt = buildChapterQuizPrompt({
            courseTitle: note.content?.title || note.topic,
            chapterTitle: chapter.title,
            chapterSummary: chapter.summary || "",
            learnerLevel: note.content?.level || note.classLevel || "Mixed"
        });

        const quizResponse = await generateGeminiResponse(prompt);
        const generatedQuiz = Array.isArray(quizResponse?.quiz) ? quizResponse.quiz : [];

        if (!generatedQuiz.length) {
            return res.status(500).json({ message: "Quiz generation failed" });
        }

        note.content.chapters[chapterIndex].quiz = generatedQuiz;
        await note.save();

        user.credits -= 5;
        if (user.credits <= 0) {
            user.isCreditAvailable = false;
        }
        await user.save();

        return res.status(200).json({
            chapterTitle,
            quiz: generatedQuiz,
            creditsLeft: user.credits
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: "Chapter quiz generation failed",
            message: error.message
        });
    }
};
