import React, { useState } from "react";
import { Search, Plus, User, LogOut, Shield, Compass, ChevronDown, CheckCircle2 } from "lucide-react";
import { UserProfile } from "../types";
import logoCompass from "../assets/images/logo_compass_1782416707665.jpg";

interface HeaderProps {
  userProfile: UserProfile | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  onAddServerClick: () => void;
  onDashboardClick: () => void;
  onLogoClick: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedTag: string;
  setSelectedTag: (tag: string) => void;
}

export default function Header({
  userProfile,
  onOpenAuth,
  onLogout,
  onAddServerClick,
  onDashboardClick,
  onLogoClick,
  searchQuery,
  setSearchQuery,
  selectedTag,
  setSelectedTag,
}: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const tagsList = ["All", "SMP", "Skyblock", "Anarchy", "Factions", "Creative", "Minigames", "Hardcore"];

  return (
    <header className="w-full bg-[#2a2a2a] border-b-8 border-black text-white py-4 px-4 sm:px-6 relative z-30">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        
        {/* Left: Beautifully Generated Logo Compass & Brand */}
        <div 
          id="brand-logo-container"
          onClick={onLogoClick}
          className="flex items-center gap-4 cursor-pointer select-none group"
        >
          {/* Glowing Compass Logo Asset from user attachment */}
          <div className="relative w-14 h-14 shrink-0 border-4 border-black bg-stone overflow-hidden shadow-[4px_4px_0px_0px_#000000] group-hover:scale-105 transition-transform duration-100 flex items-center justify-center">
            <img 
              src={logoCompass} 
              alt="MineFindrr Compass Logo" 
              className="w-full h-full object-cover image-rendering-pixelated animate-pulse"
              referrerPolicy="no-referrer"
            />
          </div>

          <div>
            <h1 className="font-press-start text-xl sm:text-3xl font-black tracking-tighter text-[#facc15] uppercase drop-shadow-[4px_4px_0_rgba(0,0,0,1)] flex items-center gap-1">
              Mine<span className="text-[#eab308]">Findrr</span>
            </h1>
            <p className="font-silkscreen text-[10px] text-gray-400">Discover your next Minecraft Server</p>
          </div>
        </div>

        {/* Center: Search & Navigation */}
        <div className="flex-1 max-w-xl">
          <div className="relative">
            <input
              id="search-servers-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search server names or tags..."
              className="w-full font-silkscreen text-xs bg-black text-white border-4 border-[#555555] py-2.5 pl-10 pr-4 focus:border-[#facc15] focus:outline-none placeholder-gray-500"
            />
            <Search className="w-5 h-5 text-gray-500 absolute left-3 top-3" />
          </div>

          {/* Quick Tag Pills */}
          <div className="flex flex-wrap gap-1.5 mt-2 overflow-x-auto max-h-16 scrollbar-none py-1">
            {tagsList.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`font-silkscreen text-[9px] px-2.5 py-1 border-2 border-black cursor-pointer transition-colors ${
                  (tag === "All" && selectedTag === "") || selectedTag === tag
                    ? "bg-[#facc15] text-black font-bold"
                    : "bg-[#444444] text-white hover:bg-[#555555]"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Auth Dropdown & Add Server Action */}
        <div className="flex items-center gap-3 self-end md:self-auto">
          {/* Add a Server Button */}
          <button
            id="add-server-header-btn"
            onClick={onAddServerClick}
            className="mc-btn-yellow text-xs px-4 py-2.5 flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">ADD A SERVER</span>
            <span className="sm:hidden">ADD</span>
          </button>

          {/* User Section */}
          {userProfile ? (
            <div className="relative">
              <button
                id="user-profile-menu-trigger"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="mc-btn text-xs px-3 py-2 flex items-center gap-1.5 cursor-pointer"
              >
                <div className="w-5 h-5 bg-[#eab308] border border-black flex items-center justify-center shrink-0">
                  <User className="w-3 h-3 text-black" />
                </div>
                <span className="max-w-[100px] truncate">{userProfile.displayName}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {/* Minecraft block dropdown panel */}
              {dropdownOpen && (
                <div 
                  id="user-dropdown-panel"
                  className="absolute right-0 mt-2 w-56 pixel-panel bg-[#c6c6c6] text-black text-xs z-50 py-1"
                >
                  <div className="p-3 border-b-4 border-black bg-[#acacac]">
                    <p className="font-silkscreen font-bold truncate">{userProfile.displayName}</p>
                    <p className="font-silkscreen text-[9px] text-gray-700 truncate">{userProfile.email}</p>
                    <div className="mt-1.5 flex items-center gap-1">
                      <span className="px-1.5 py-0.5 bg-black text-yellow-400 font-press-start text-[8px] uppercase">
                        {userProfile.role}
                      </span>
                    </div>
                  </div>

                  {/* Options */}
                  <div className="p-1.5 space-y-1">
                    {(userProfile.role === "owner" || userProfile.role === "admin" || userProfile.role === "manager") && (
                      <button
                        id="nav-to-admin-dashboard"
                        onClick={() => {
                          onDashboardClick();
                          setDropdownOpen(false);
                        }}
                        className="w-full text-left font-silkscreen px-3 py-2 border-2 border-transparent hover:border-black hover:bg-yellow-100 flex items-center gap-2 cursor-pointer text-yellow-900 font-bold"
                      >
                        <Shield className="w-4 h-4" />
                        DASHBOARD
                      </button>
                    )}

                    <button
                      id="logout-btn"
                      onClick={() => {
                        onLogout();
                        setDropdownOpen(false);
                      }}
                      className="w-full text-left font-silkscreen px-3 py-2 border-2 border-transparent hover:border-black hover:bg-red-100 flex items-center gap-2 cursor-pointer text-red-900"
                    >
                      <LogOut className="w-4 h-4" />
                      SIGN OUT
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              id="header-login-btn"
              onClick={onOpenAuth}
              className="mc-btn text-xs px-4 py-2.5 cursor-pointer"
            >
              SIGN IN
            </button>
          )}
        </div>

      </div>

      {/* 3D Spin Animation inline CSS helper */}
      <style>{`
        .preserve-3d {
          transform-style: preserve-3d;
        }
        @keyframes spin-slow {
          from {
            transform: rotateY(0deg) rotateX(15deg);
          }
          to {
            transform: rotateY(360deg) rotateX(15deg);
          }
        }
        .animate-spin-slow {
          animation: spin-slow 15s linear infinite;
        }
      `}</style>
    </header>
  );
}
