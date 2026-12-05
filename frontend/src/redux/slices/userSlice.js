import { createSlice } from "@reduxjs/toolkit";
import { loadUser } from "../../utils/session";

const emptyUser = {
    _id: "",
    name: "",
    email : "",
    phone: "",
    role: "",
    requestedRole: "",
    status: "",
    isAuth: false
}

// Start as logged in if a session was saved on this browser.
// Sessions saved before approvals existed have no status and count as Active.
const savedUser = loadUser();
const initialState = savedUser
    ? { ...emptyUser, status: "Active", ...savedUser, role: savedUser.role || "", isAuth: true }
    : emptyUser;

const userSlice = createSlice({
    name: "user",
    initialState,
    reducers: {
        setUser: (state, action) => {
            const { _id, name, phone, email, role, status, requestedRole } = action.payload;
            state._id = _id;
            state.name = name;
            state.phone = phone;
            state.email = email;
            state.role = role || "";
            state.requestedRole = requestedRole || "";
            // Accounts from before approvals existed have no status: they are Active
            state.status = status || "Active";
            state.isAuth = true;
        },

        removeUser: (state) => {
            state._id = "";
            state.email = "";
            state.name = "";
            state.phone = "";
            state.role = "";
            state.requestedRole = "";
            state.status = "";
            state.isAuth = false;
        }
    }
})

export const { setUser, removeUser } = userSlice.actions;
export default userSlice.reducer;
