import { AuthState } from "@/src/types/auth";
import { createSlice } from "@reduxjs/toolkit";

const initialState: AuthState = {
  authRedirectField: "",
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  permissions: [],
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthRedirectField: (state, action) => {
      state.authRedirectField = action.payload;
    },
    setCredentials: (state, action) => {
      const { user, token } = action.payload;
      // Session refreshes (e.g. on tab focus) re-dispatch the minimal session user;
      // merge onto the richer profile data instead of wiping it. Replace only when
      // the account actually changed.
      const sameAccount = state.user && user && (state.user.id === user.id || state.user.email === user.email);
      if (sameAccount) {
        const defined = Object.fromEntries(Object.entries(user).filter(([, v]) => v !== undefined));
        state.user = { ...state.user, ...defined } as typeof state.user;
      } else {
        state.user = user;
      }
      state.token = token;
      state.isAuthenticated = true;
      state.isLoading = false;
    },
    setLogout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.permissions = [];
    },
    setPermissions: (state, action) => {
      state.permissions = action.payload;
    },
    stopLoading: (state) => {
      state.isLoading = false;
    },
    updateUser: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
  },
});

export const { setAuthRedirectField, setCredentials, setLogout, stopLoading, updateUser, setPermissions } = authSlice.actions;

export default authSlice.reducer;
