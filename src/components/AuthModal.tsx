import React, { useState } from "react";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  signOut,
  updateProfile
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, googleProvider, db } from "../firebase";
import { LogIn, UserPlus, X, LogOut, ShieldAlert } from "lucide-react";
import { UserProfile, UserRole } from "../types";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (profile: UserProfile | null) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSyncUserProfile = async (user: any) => {
    try {
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);
      
      let profile: UserProfile;

      // Automatically promote xxliamlimey@gmail.com to owner
      const isOwnerEmail = user.email && user.email.toLowerCase() === "xxliamlimey@gmail.com";
      const autoRole: UserRole = isOwnerEmail ? "owner" : "user";

      if (!userSnap.exists()) {
        // Create new user profile
        profile = {
          uid: user.uid,
          email: user.email || "",
          displayName: user.displayName || displayName || user.email?.split("@")[0] || "Steve",
          role: autoRole,
          createdAt: new Date(),
        };
        await setDoc(userRef, {
          ...profile,
          createdAt: serverTimestamp(),
        });
      } else {
        const existingData = userSnap.data();
        profile = {
          uid: existingData.uid || user.uid,
          email: existingData.email || user.email || "",
          displayName: existingData.displayName || user.displayName || "Steve",
          role: isOwnerEmail ? "owner" : (existingData.role || "user"),
          createdAt: existingData.createdAt ? existingData.createdAt.toDate() : new Date(),
        };

        // If email matches owner but they don't have the owner role in db yet, update it
        if (isOwnerEmail && existingData.role !== "owner") {
          await setDoc(userRef, { role: "owner" }, { merge: true });
        }
      }

      onAuthSuccess(profile);
      onClose();
    } catch (err: any) {
      console.error("Error syncing user profile:", err);
      setError("Failed to sync your profile. Please try again.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegister) {
        if (!displayName.trim()) {
          setError("Display Name is required!");
          setLoading(false);
          return;
        }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: displayName });
        await handleSyncUserProfile(userCredential.user);
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        await handleSyncUserProfile(userCredential.user);
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/email-already-in-use") {
        setError("Email is already registered!");
      } else if (err.code === "auth/weak-password") {
        setError("Password should be at least 6 characters.");
      } else if (err.code === "auth/wrong-password" || err.code === "auth/user-not-found" || err.code === "auth/invalid-credential") {
        setError("Invalid email or password.");
      } else {
        setError(err.message || "Authentication failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await handleSyncUserProfile(result.user);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Google Sign-In failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
      <div 
        id="auth-modal"
        className="w-full max-w-md p-6 relative pixel-panel bg-[#c6c6c6] text-black"
      >
        {/* Close Button */}
        <button 
          id="close-auth-modal"
          onClick={onClose}
          className="absolute top-4 right-4 p-1 border-2 border-black bg-[#8c8c8c] text-white active:translate-y-[2px] transition-transform cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="font-press-start text-lg uppercase tracking-tight mb-2 drop-shadow-[1px_1px_0px_#ffffff]">
            {isRegister ? "Join MineFindrr" : "Sign In"}
          </h2>
          <p className="font-silkscreen text-xs text-gray-700">
            {isRegister ? "Register to add your own servers!" : "Sign in to access advanced features"}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 border-4 border-black bg-red-100 text-red-900 font-silkscreen text-xs flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Email/Password Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block font-silkscreen text-xs mb-1 font-bold">Steve/Alex Username:</label>
              <input 
                id="auth-display-name"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="MinecraftName"
                className="w-full font-silkscreen text-sm bg-black text-white border-4 border-[#555555] p-2 focus:border-white focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block font-silkscreen text-xs mb-1 font-bold">Email Address:</label>
            <input 
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="steve@minecraft.net"
              className="w-full font-silkscreen text-sm bg-black text-white border-4 border-[#555555] p-2 focus:border-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-silkscreen text-xs mb-1 font-bold">Password:</label>
            <input 
              id="auth-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full font-silkscreen text-sm bg-black text-white border-4 border-[#555555] p-2 focus:border-white focus:outline-none"
            />
          </div>

          <button 
            id="auth-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full py-3 mc-btn-yellow text-sm cursor-pointer disabled:opacity-50"
          >
            {loading ? "PROCESSING..." : isRegister ? "CREATE ACCOUNT" : "LOGIN TO ACCOUNT"}
          </button>
        </form>

        <div className="relative my-6 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t-4 border-dashed border-[#8c8c8c]"></div>
          </div>
          <span className="relative px-3 bg-[#c6c6c6] font-silkscreen text-xs text-gray-700">OR</span>
        </div>

        {/* Google Provider Button */}
        <button 
          id="google-signin-btn"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full py-3 border-4 border-black bg-white text-black font-silkscreen text-xs font-bold hover:bg-gray-100 active:translate-y-[2px] transition-transform shadow-[4px_4px_0px_0px_#000000] flex items-center justify-center gap-2 cursor-pointer"
        >
          {/* Stylized custom google icon */}
          <span className="font-press-start text-red-500">G</span>
          <span className="font-press-start text-blue-500">O</span>
          <span className="font-press-start text-yellow-500">O</span>
          <span className="font-press-start text-green-500">G</span>
          CONTINUE WITH GOOGLE
        </button>

        {/* Toggle */}
        <div className="mt-6 text-center">
          <button 
            id="toggle-auth-mode"
            onClick={() => {
              setIsRegister(!isRegister);
              setError("");
            }}
            className="font-silkscreen text-xs text-blue-800 underline hover:text-blue-900 cursor-pointer"
          >
            {isRegister ? "Already have an account? Sign In" : "Don't have an account? Register Now"}
          </button>
        </div>
      </div>
    </div>
  );
}
