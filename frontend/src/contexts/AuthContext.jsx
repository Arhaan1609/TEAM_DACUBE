import { createContext, useContext, useState, useEffect } from 'react';
import { onAuthChange, generateAnonymousName } from '../services/authService';

const AuthContext = createContext({});

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [anonymousName, setAnonymousName] = useState(null);

    useEffect(() => {
        // Set a timeout to stop loading after 2 seconds regardless
        const timeout = setTimeout(() => {
            console.warn('Auth loading timeout - proceeding without auth');
            setLoading(false);
        }, 2000);

        const unsubscribe = onAuthChange((currentUser) => {
            clearTimeout(timeout); // Clear timeout if auth initializes
            setUser(currentUser);
            if (currentUser) {
                setAnonymousName(generateAnonymousName(currentUser.uid));
            } else {
                setAnonymousName(null);
            }
            setLoading(false);
        });

        return () => {
            clearTimeout(timeout);
            unsubscribe();
        };
    }, []);

    const value = {
        user,
        anonymousName,
        loading,
        isAuthenticated: !!user
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
