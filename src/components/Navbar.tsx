import React from "react";
import { Car, LogIn, LogOut, User as UserIcon, ShieldAlert } from "lucide-react";
import { useAuth } from "../context/AuthContext.tsx";

interface NavbarProps {
  onOpenAuth: () => void;
  activeTab: "home" | "bookings" | "admin";
  setActiveTab: (tab: "home" | "bookings" | "admin") => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAuth, activeTab, setActiveTab }) => {
  const { user, profile, logout } = useAuth();

  return (
    <nav id="navbar" className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <button
              onClick={() => setActiveTab("home")}
              className="flex items-center space-x-2 text-indigo-600 focus:outline-hidden hover:opacity-90 transition-opacity"
            >
              <Car className="h-8 w-8 text-indigo-600" />
              <span className="font-sans font-extrabold text-xl tracking-tight text-gray-900">
                Car<span className="text-indigo-600">Rental</span>
              </span>
            </button>

            {/* Navigation Options */}
            <div className="hidden sm:ml-8 sm:flex sm:space-x-4">
              <button
                onClick={() => setActiveTab("home")}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === "home"
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                }`}
              >
                Flota samochodów
              </button>

              {user && (
                <button
                  onClick={() => setActiveTab("bookings")}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-all ${
                    activeTab === "bookings"
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Moje rezerwacje
                </button>
              )}

              {profile?.role === "admin" && (
                <button
                  onClick={() => setActiveTab("admin")}
                  className={`px-3 py-2 rounded-md text-sm font-medium flex items-center space-x-1.5 transition-all ${
                    activeTab === "admin"
                      ? "bg-red-50 text-red-700 border-red-200"
                      : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                  }`}
                >
                  <ShieldAlert className="h-4 w-4" />
                  <span>Panel Admina</span>
                </button>
              )}
            </div>
          </div>

          {/* User Section / Login triggers */}
          <div className="flex items-center">
            {user ? (
              <div className="flex items-center space-x-3 sm:space-x-4">
                {/* User Info */}
                <div className="hidden md:flex flex-col text-right">
                  <span className="text-sm font-medium text-gray-900">{profile?.name || user.displayName || "Klient"}</span>
                  <span className="text-xs text-gray-500 flex items-center justify-end space-x-1">
                    {profile?.role === "admin" ? (
                      <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-extrabold text-[10px] uppercase">
                        Admin
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-medium text-[10px] uppercase">
                        Klient
                      </span>
                    )}
                  </span>
                </div>

                {/* Profile Icon / Mobile signout */}
                <div className="p-2 rounded-full bg-indigo-50 text-indigo-700 hidden sm:block">
                  <UserIcon className="h-5 w-5" />
                </div>

                {/* Logout Button */}
                <button
                  onClick={() => {
                    logout();
                    setActiveTab("home");
                  }}
                  className="inline-flex items-center px-3.5 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-hidden transition-all duration-150"
                >
                  <LogOut className="h-4 w-4 mr-1.5 text-gray-500" />
                  <span className="hidden sm:inline">Wyloguj</span>
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm focus:outline-hidden transition-all duration-150"
              >
                <LogIn className="h-4 w-4 mr-1.5" />
                <span>Zaloguj się</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
export default Navbar;
