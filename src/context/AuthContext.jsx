import React, { createContext, useContext, useState, useEffect } from 'react';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    sendPasswordResetEmail,
    onAuthStateChanged,
    updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [userProfile, setUserProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Listen for auth state changes
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                setUser(firebaseUser);
                // Fetch user profile from Firestore
                try {
                    const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
                    if (userDoc.exists()) {
                        setUserProfile(userDoc.data());
                    }
                } catch (err) {
                    console.error('Error fetching user profile:', err);
                }
            } else {
                setUser(null);
                setUserProfile(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // Register new user
    const register = async (email, password, name, district, village) => {
        setError(null);
        try {
            const { user: newUser } = await createUserWithEmailAndPassword(auth, email, password);

            // Update display name
            await updateProfile(newUser, { displayName: name });

            // Create user profile in Firestore
            const userProfile = {
                uid: newUser.uid,
                email,
                name,
                district,
                village,
                role: 'asha_worker',
                createdAt: new Date().toISOString(),
                lastLogin: new Date().toISOString(),
                screeningsCount: 0,
                isActive: true
            };

            await setDoc(doc(db, 'users', newUser.uid), userProfile);
            setUserProfile(userProfile);

            return { success: true, user: newUser };
        } catch (err) {
            setError(err.message);
            return { success: false, error: err.message };
        }
    };

    // Login
    const login = async (email, password) => {
        setError(null);
        try {
            const { user: loggedInUser } = await signInWithEmailAndPassword(auth, email, password);

            // Update last login
            await setDoc(doc(db, 'users', loggedInUser.uid), {
                lastLogin: new Date().toISOString()
            }, { merge: true });

            return { success: true, user: loggedInUser };
        } catch (err) {
            setError(err.message);
            return { success: false, error: err.message };
        }
    };

    // Logout
    const logout = async () => {
        try {
            await signOut(auth);
            return { success: true };
        } catch (err) {
            setError(err.message);
            return { success: false, error: err.message };
        }
    };

    // Reset password
    const resetPassword = async (email) => {
        setError(null);
        try {
            await sendPasswordResetEmail(auth, email);
            return { success: true };
        } catch (err) {
            setError(err.message);
            return { success: false, error: err.message };
        }
    };

    // Update user profile
    const updateUserProfile = async (data) => {
        if (!user) return { success: false, error: 'Not logged in' };

        try {
            await setDoc(doc(db, 'users', user.uid), data, { merge: true });
            setUserProfile(prev => ({ ...prev, ...data }));
            return { success: true };
        } catch (err) {
            setError(err.message);
            return { success: false, error: err.message };
        }
    };

    const value = {
        user,
        userProfile,
        loading,
        error,
        register,
        login,
        logout,
        resetPassword,
        updateUserProfile,
        isAuthenticated: !!user
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
