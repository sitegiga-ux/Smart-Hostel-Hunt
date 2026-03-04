<<<<<<< HEAD
import React, { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  const login = (userData) => {
    setUser(userData)
  }

  const register = (userData) => {
    setUser(userData)
  }

  const logout = () => {
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
=======
import React, { createContext, useReducer, useCallback, useEffect } from 'react';
import { auth } from '../services/api';

export const AuthContext = createContext();

const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: true, // Start as loading to check auth on mount
  error: null,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'INIT_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };

    case 'INIT_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: !!action.payload,
        isLoading: false,
        error: null,
      };

    case 'INIT_COMPLETE':
      return {
        ...state,
        isLoading: false,
      };

    case 'LOGIN_START':
    case 'REGISTER_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };

    case 'LOGIN_SUCCESS':
    case 'REGISTER_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };

    case 'LOGIN_ERROR':
    case 'REGISTER_ERROR':
      return {
        ...state,
        isLoading: false,
        error: action.payload,
        isAuthenticated: false,
      };

    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };

    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: !!action.payload,
      };

    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check if user is already logged in on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        dispatch({ type: 'INIT_START' });
        const { data } = await auth.getMe();
        if (data.success && data.user) {
          dispatch({ type: 'INIT_SUCCESS', payload: data.user });
        } else {
          dispatch({ type: 'INIT_COMPLETE' });
        }
      } catch (error) {
        // User not authenticated or session expired
        console.log('Auth check failed, user not logged in:', error.message);
        dispatch({ type: 'INIT_COMPLETE' });
      }
    };

    checkAuth();
  }, []);

  const login = useCallback(async (email, password) => {
    dispatch({ type: 'LOGIN_START' });

    try {
      const { data } = await auth.login({ email, password });

      if (data.success) {
        dispatch({ type: 'LOGIN_SUCCESS', payload: data.user });
        return { success: true, user: data.user };
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Login failed. Please try again.';
      dispatch({ type: 'LOGIN_ERROR', payload: errorMessage });
      return { success: false, error: errorMessage };
    }
  }, []);

  const register = useCallback(async (userData) => {
    dispatch({ type: 'REGISTER_START' });

    try {
      const { data } = await auth.register(userData);

      if (data.success) {
        dispatch({ type: 'REGISTER_SUCCESS', payload: data.user });
        return { success: true, user: data.user };
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        'Registration failed. Please try again.';
      dispatch({ type: 'REGISTER_ERROR', payload: errorMessage });
      return { success: false, error: errorMessage };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await auth.logout();
      dispatch({ type: 'LOGOUT' });
      return { success: true };
    } catch (error) {
      console.error('Logout failed:', error);
      // Still logout locally even if API call fails
      dispatch({ type: 'LOGOUT' });
      return { success: false };
    }
  }, []);

  const verifyEmail = useCallback(async (token) => {
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      const { data } = await auth.verifyEmail({ token });
      dispatch({ type: 'SET_LOADING', payload: false });
      return { success: true, message: data.message };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        'Email verification failed. Please try again.';
      dispatch({ type: 'SET_LOADING', payload: false });
      return { success: false, error: errorMessage };
    }
  }, []);

  const resendVerification = useCallback(async (email) => {
    try {
      const { data } = await auth.resendVerification({ email });
      return { success: true, message: data.message, token: data.token };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        'Failed to resend verification email. Please try again.';
      return { success: false, error: errorMessage };
    }
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const value = {
    // State
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    error: state.error,

    // Actions
    login,
    register,
    logout,
    verifyEmail,
    resendVerification,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
>>>>>>> naeem-work
