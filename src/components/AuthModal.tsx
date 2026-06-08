import React, { useState } from "react";
import { X, Mail, Lock, User, AlertCircle, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext.tsx";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { loginWithGoogle, registerWithEmail, loginWithEmail } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  
  // Validation States
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const validateForm = () => {
    const tempErrors: { [key: string]: string } = {};
    
    if (!email) {
      tempErrors.email = "Adres e-mail jest wymagany";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      tempErrors.email = "Wprowadź poprawny adres e-mail";
    }

    if (!password) {
      tempErrors.password = "Hasło jest wymagane";
    } else if (password.length < 6) {
      tempErrors.password = "Hasło musi mieć co najmniej 6 znaków";
    }

    if (isSignUp && !name.trim()) {
      tempErrors.name = "Imię i nazwisko są wymagane";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      if (isSignUp) {
        await registerWithEmail(email, password, name);
      } else {
        await loginWithEmail(email, password);
      }
      onClose();
    } catch (err: any) {
      console.error("Auth error:", err);
      if (err.code === "auth/email-already-in-use") {
        setAuthError("Ten adres e-mail jest już zarejestrowany");
      } else if (err.code === "auth/wrong-password" || err.code === "auth/user-not-found" || err.code === "auth/invalid-credential") {
        setAuthError("Błędny e-mail lub hasło");
      } else {
        setAuthError(err.message || "Wystąpił nieoczekiwany błąd uwierzytelniania.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError("");
    setSubmitting(true);
    try {
      await loginWithGoogle();
      onClose();
    } catch (err: any) {
      setAuthError("Logowanie próbne przez konto Google nie powiodło się.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="auth-modal" className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden transition-all duration-300">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 focus:outline-hidden hover:bg-gray-100 rounded-full p-1.5 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="p-8">
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold font-sans text-gray-950">
              {isSignUp ? "Stwórz darmowe konto" : "Zaloguj się do portalu"}
            </h3>
            <p className="text-sm text-gray-500 mt-2">
              {isSignUp 
                ? "Uzyskaj natychmiastowy dostęp do nowoczesnej floty aut" 
                : "Zarządzaj rezerwacjami i śledź status swojego wynajmu"}
            </p>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm flex items-start space-x-2">
              <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                  Imię i nazwisko
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                    <User className="h-4.5 w-4.5" />
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="np. Jan Kowalski"
                    className={`w-full pl-10 pr-4 py-2.5 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
                      errors.name ? "border-red-300 bg-red-50/20" : "border-gray-300"
                    }`}
                  />
                </div>
                {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Adres E-mail
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Mail className="h-4.5 w-4.5" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="twoj@email.pl"
                  className={`w-full pl-10 pr-4 py-2.5 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
                    errors.email ? "border-red-300 bg-red-50/20" : "border-gray-300"
                  }`}
                />
              </div>
              {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
                Hasło
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Lock className="h-4.5 w-4.5" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full pl-10 pr-4 py-2.5 border rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
                    errors.password ? "border-red-300 bg-red-50/20" : "border-gray-300"
                  }`}
                />
              </div>
              {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-55 shadow-md focus:outline-hidden focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all cursor-pointer"
            >
              {submitting ? "Uwierzytelnianie..." : isSignUp ? "Zarejestruj się" : "Zaloguj się"}
            </button>
          </form>

          {/* Sibling Auth Switch */}
          <div className="mt-4 text-center">
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setErrors({});
                setAuthError("");
              }}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 focus:outline-hidden hover:underline"
            >
              {isSignUp ? "Masz już konto? Zaloguj się" : "Nie masz konta? Zarejestruj się za darmo"}
            </button>
          </div>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-gray-500 font-medium">Lub kontynuuj przez</span>
            </div>
          </div>

          {/* Google Sign In Auth Option */}
          <button
            onClick={handleGoogleSignIn}
            disabled={submitting}
            className="w-full inline-flex justify-center items-center py-2.5 px-4 border border-gray-300 rounded-xl bg-white text-sm font-bold text-gray-700 shadow-xs hover:bg-gray-50 disabled:opacity-55 transition-all cursor-pointer"
          >
            <svg className="h-5 w-5 mr-2 shrink-0" viewBox="0 0 24 24" width="24" height="24">
              <g transform="matrix(1, 0, 0, 1, 0, 0)">
                <path
                  d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1v2.57h3.3c1.93,-1.78 3.04,-4.4 3.04,-7.48c0,-0.31 -0.03,-0.61 -0.07,-0.89z"
                  fill="#4285F4"
                />
                <path
                  d="M12,20.5c2.3,0 4.22,-0.76 5.63,-2.08l-3.3,-2.57c-0.91,0.61 -2.08,0.97 -3.33,0.97c-2.56,0 -4.73,-1.73 -5.5,-4.06H2.1v2.65C3.59,18.06 7.55,20.5 12,20.5z"
                  fill="#34A853"
                />
                <path
                  d="M6.5,12.76c-0.19,-0.58 -0.3,-1.2 -0.3,-1.84s0.11,-1.26 0.3,-1.84V6.43H2.1C1.39,7.85 1,9.47 1,11.16c0,1.69 0.39,3.31 1.1,4.72l3.4,-2.65z"
                  fill="#FBBC05"
                />
                <path
                  d="M12,5.24c1.25,0 2.37,0.43 3.25,1.27l2.43,-2.43C16.21,2.77 14.24,2 12,2C7.55,2 3.59,4.44 2.1,8.51l3.4,2.65c0.77,-2.33 2.94,-4.06 5.5,-4.06z"
                  fill="#EA4335"
                />
              </g>
            </svg>
            <span>Konto Google</span>
          </button>
          
          {/* Note regarding administrative account login */}
          <div className="mt-6 flex items-center justify-center space-x-1.5 p-2 bg-amber-50 rounded-lg text-[11px] text-amber-800 leading-normal border border-amber-200">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-600" />
            <p>Użyj e-maila 12905@student.pansim.edu.pl, aby autoprozycjonować się jako administrator floty.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
export default AuthModal;
