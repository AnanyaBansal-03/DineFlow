import { createSlice } from "@reduxjs/toolkit";
import { loadUser } from "../../utils/session";

const emptyUser = {
    _id: "",
    name: "",
    email : "",
    phone: "",
    role: "",
    isAuth: false
}

// Start as logged in if a session was saved on this browser
const savedUser = loadUser();
const initialState = savedUser ? { ...emptyUser, ...savedUser, isAuth: true } : emptyUser;

const userSlice = createSlice({
    name: "user",
    initialState,
    reducers: {
        setUser: (state, action) => {
            const { _id, name, phone, email, role  } = action.payload;
            state._id = _id;
            state.name = name;
            state.phone = phone;
            state.email = email;
            state.role = role;
            state.isAuth = true;
        },

        removeUser: (state) => {
            state._id = "";
            state.email = "";
            state.name = "";
            state.phone = "";
            state.role = "";
            state.isAuth = false;
        }
    }
})

export const { setUser, removeUser } = userSlice.actions;
export default userSlice.reducer;