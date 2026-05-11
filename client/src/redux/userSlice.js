import { createSlice } from "@reduxjs/toolkit";


const userSlice = createSlice({
    name:"user",
    initialState:{
        userData:null
    },
    reducers:{
        setUserData:(state,action)=>{
            state.userData = action.payload

        },
        updateCredits:(state,action)=>{
            if(state.userData){
                state.userData.credits = action.payload
            }
        },
        updateBadges:(state,action)=>{
            if(state.userData){
                state.userData.badges = action.payload
            }
        }
    }
})

export const {setUserData , updateCredits, updateBadges} = userSlice.actions

export default userSlice.reducer