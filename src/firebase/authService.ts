import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc, collection, getDocs } from 'firebase/firestore';
import { auth, db } from './config';
import type { UserRole, UserProfile } from './permissions';

/**
 * Crea un nuevo usuario con rol en Firebase Auth y Firestore
 */
export const createUserWithRole = async (
  email: string,
  password: string,
  displayName: string,
  role: UserRole
): Promise<UserProfile> => {
  try {
    // Crear usuario en Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Actualizar display name
    await updateProfile(user, { displayName });

    // Guardar perfil de usuario en Firestore con rol
    const userProfile: UserProfile = {
      uid: user.uid,
      email: user.email || '',
      displayName,
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await setDoc(doc(db, 'users', user.uid), userProfile);

    return userProfile;
  } catch (error) {
    console.error('Error creating user with role:', error);
    throw error;
  }
};

/**
 * Obtiene el perfil del usuario incluyendo su rol
 */
export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      const data = userDoc.data();
      return {
        uid: data.uid,
        email: data.email,
        displayName: data.displayName,
        role: data.role,
        createdAt: data.createdAt?.toDate?.() || new Date(),
        updatedAt: data.updatedAt?.toDate?.() || new Date(),
      };
    }
    return null;
  } catch (error) {
    console.error('Error getting user profile:', error);
    return null;
  }
};

/**
 * Inicia sesión y obtiene el perfil del usuario
 */
export const loginWithProfile = async (email: string, password: string): Promise<UserProfile> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const userProfile = await getUserProfile(userCredential.user.uid);
    
    if (!userProfile) {
      throw new Error('User profile not found');
    }

    return userProfile;
  } catch (error) {
    console.error('Error login with profile:', error);
    throw error;
  }
};

/**
 * Cierra sesión
 */
export const logout = async (): Promise<void> => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Error logging out:', error);
    throw error;
  }
};

/**
 * Observa los cambios de autenticación y obtiene el perfil
 */
export const onAuthStateChangedWithProfile = (
  callback: (userProfile: UserProfile | null) => void
): (() => void) => {
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      const userProfile = await getUserProfile(user.uid);
      callback(userProfile);
    } else {
      callback(null);
    }
  });
};

/**
 * Actualiza el rol de un usuario (solo para ADMIN)
 */
export const updateUserRole = async (uid: string, newRole: UserRole): Promise<void> => {
  try {
    const userRef = doc(db, 'users', uid);
    await setDoc(userRef, { role: newRole, updatedAt: new Date() }, { merge: true });
  } catch (error) {
    console.error('Error updating user role:', error);
    throw error;
  }
};

/**
 * Obtiene todos los usuarios (solo para ADMIN)
 */
export const getAllUsers = async (): Promise<UserProfile[]> => {
  try {
    const usersSnapshot = await getDocs(collection(db, 'users'));
    return usersSnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        uid: data.uid,
        email: data.email,
        displayName: data.displayName,
        role: data.role,
        createdAt: data.createdAt?.toDate?.() || new Date(),
        updatedAt: data.updatedAt?.toDate?.() || new Date(),
      };
    });
  } catch (error) {
    console.error('Error getting all users:', error);
    return [];
  }
};
