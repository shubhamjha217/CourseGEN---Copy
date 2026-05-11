import axios from "axios"
import { serverUrl } from "../App"
import { setUserData } from "../redux/userSlice"

export const getCurrentUser = async (dispatch) => {
    try {
        const result = await axios.get(serverUrl + "/api/user/currentuser" , {withCredentials:true})
        
        dispatch(setUserData(result.data))
    } catch (error) {
        console.log(error)
    }
}

export const generateNotes = async (payload) => {
    try {
        const result = await axios.post(serverUrl+ "/api/notes/generate-notes" , payload , {withCredentials:true})
        return result.data

    } catch (error) {
        console.log(error)
        throw error
    }
}

export const generateChapterQuiz = async ({ courseId, chapterTitle }) => {
    try {
        const result = await axios.post(
            `${serverUrl}/api/notes/${courseId}/generate-quiz`,
            { chapterTitle },
            { withCredentials: true }
        );
        return result.data;
    } catch (error) {
        console.log(error);
        throw error;
    }
}

export const downloadPdf = async (result) => {
    try {
        const response = await axios.post(serverUrl+ "/api/pdf/generate-pdf" , {result} , {
            responseType:"blob" , withCredentials:true
        })

        const blob = new Blob([response.data], {
      type: "application/pdf"
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ExamNotesAI.pdf";
    link.click();

    window.URL.revokeObjectURL(url);
    } catch (error) {
         throw new Error("PDF download failed");

    }
}

export const getMyCourses = async () => {
    const result = await axios.get(`${serverUrl}/api/notes/getnotes`, { withCredentials: true });
    return Array.isArray(result.data) ? result.data : [];
}

export const getCourseById = async (courseId) => {
    const result = await axios.get(`${serverUrl}/api/notes/${courseId}`, { withCredentials: true });
    return result.data;
}

export const deleteCourseById = async (courseId) => {
    const result = await axios.delete(`${serverUrl}/api/notes/${courseId}`, { withCredentials: true });
    return result.data;
}

export const persistUserBadges = async (badges) => {
    const result = await axios.post(
        `${serverUrl}/api/user/badges`,
        { badges },
        { withCredentials: true }
    );
    return result.data;
}

export const loginWithGoogleBackend = async ({ name, email }, dispatch) => {
    const result = await axios.post(
        `${serverUrl}/api/auth/google`,
        { name, email },
        { withCredentials: true }
    );
    if (dispatch) {
        dispatch(setUserData(result.data));
    }
    return result.data;
}

export const signupWithEmail = async ({ name, email, password }, dispatch) => {
    const result = await axios.post(
        `${serverUrl}/api/auth/signup-email`,
        { name, email, password },
        { withCredentials: true }
    );
    if (dispatch) dispatch(setUserData(result.data));
    return result.data;
}

export const loginWithEmail = async ({ email, password }, dispatch) => {
    const result = await axios.post(
        `${serverUrl}/api/auth/login-email`,
        { email, password },
        { withCredentials: true }
    );
    if (dispatch) dispatch(setUserData(result.data));
    return result.data;
}