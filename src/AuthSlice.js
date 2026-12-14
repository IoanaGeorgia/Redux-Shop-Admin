import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
  name: 'authSlice',
  initialState: {
    user: null,
    isAuthenticated: false,
  },
  reducers: {
    setAuthVals: (state, action) => {
      state.user = action.payload;
      if(state.user && Object.keys(state.user).length > 0) {
        state.isAuthenticated = true;
      }else{
        state.isAuthenticated = false;  
      }
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setAuthVals, logout } = authSlice.actions;

export const selectIsAuthenticated = (state) => state.authSlice.isAuthenticated;
export const selectCurrentUser = (state) => state.authSlice.user;

export default authSlice.reducer;