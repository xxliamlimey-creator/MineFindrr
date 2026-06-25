import React, { useState } from "react";
import { Copy, Check, Star, ShieldAlert } from "lucide-react";
import { ServerSubmission, UserProfile } from "../types";

interface ServerCardProps {
  key?: string | number;
  server: ServerSubmission;
  userProfile: UserProfile | null;
  onDeleteServer?: (serverId: string) => any; // For admins to hide/delete listings from home page
}

export default function ServerCard({ server, userProfile, onDeleteServer }: ServerCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyIP = async () => {
    try {
      await navigator.clipboard.writeText(server.ip);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  // Color mapping helper for standard Minecraft labels to give colorful retro tags
  const getTagColor = (tag: string) => {
    const t = tag.toUpperCase();
    if (t === "SMP") return "bg-green-600 text-white border-green-800";
    if (t === "SKYBLOCK") return "bg-blue-600 text-white border-blue-800";
    if (t === "ANARCHY") return "bg-red-600 text-white border-red-800";
    if (t === "FACTIONS") return "bg-amber-600 text-white border-amber-800";
    if (t === "CREATIVE") return "bg-purple-600 text-white border-purple-800";
    if (t === "MINIGAMES") return "bg-pink-600 text-white border-pink-800";
    if (t === "HARDCORE") return "bg-rose-900 text-white border-rose-950";
    return "bg-zinc-700 text-gray-100 border-zinc-900";
  };

  const isAdminOrOwner = userProfile && (userProfile.role === "admin" || userProfile.role === "owner" || userProfile.role === "manager");

  return (
    <div 
      className="relative flex flex-col md:flex-row gap-5 p-5 bg-[#2d2d2d] border-4 border-black shadow-[6px_6px_0px_0px_#000000] hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[10px_10px_0px_0px_#000000] transition-all group"
    >
      {/* Server Icon Placeholder / Image */}
      <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 border-4 border-black bg-stone flex items-center justify-center overflow-hidden relative shadow-inner">
        {server.iconUrl ? (
          <img 
            src={server.iconUrl} 
            alt={server.title} 
            className="w-full h-full object-cover image-rendering-pixelated"
            onError={(e) => {
              // Failback to visual placeholder if image fails to load
              e.currentTarget.style.display = 'none';
              const parent = e.currentTarget.parentElement;
              if (parent) {
                const placeholder = parent.querySelector('.fallback-icon');
                if (placeholder) placeholder.classList.remove('hidden');
              }
            }}
          />
        ) : null}
        
        {/* Grass Block Pixel Fallback Icon */}
        <div className={`fallback-icon ${server.iconUrl ? 'hidden' : ''} w-full h-full flex flex-col`}>
          {/* Top layer (Grass) */}
          <div className="h-1/3 bg-green-600 border-b-2 border-green-700 flex flex-wrap">
            <div className="w-1/4 h-full bg-green-500"></div>
            <div className="w-1/4 h-full bg-green-700"></div>
            <div className="w-1/4 h-full bg-emerald-600"></div>
            <div className="w-1/4 h-full bg-green-600"></div>
          </div>
          {/* Bottom layer (Dirt) */}
          <div className="h-2/3 bg-amber-900 flex flex-wrap relative">
            <div className="absolute top-0 left-1/4 w-1/4 h-2 bg-green-700"></div>
            <div className="absolute top-0 left-2/3 w-1/5 h-1.5 bg-green-800"></div>
            <div className="w-1/3 h-full bg-amber-950"></div>
            <div className="w-1/3 h-full bg-[#5c3d2e]"></div>
            <div className="w-1/3 h-full bg-amber-900"></div>
          </div>
          <span className="absolute inset-0 flex items-center justify-center font-press-start text-[14px] text-white text-shadow-md">
            {server.title.substring(0, 2).toUpperCase()}
          </span>
        </div>
      </div>

      {/* Main Server Information */}
      <div className="flex-1 flex flex-col justify-between min-w-0">
        <div>
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3 className="font-press-start text-xs sm:text-sm text-[#facc15] tracking-tight uppercase group-hover:text-yellow-300 transition-colors truncate">
              {server.title}
            </h3>
            
            {/* Admin Delete Action directly from card (if authorized) */}
            {isAdminOrOwner && onDeleteServer && (
              <button
                onClick={() => {
                  if (window.confirm(`Are you sure you want to remove/hide the server "${server.title}"?`)) {
                    onDeleteServer(server.id);
                  }
                }}
                className="mc-btn-red text-[8px] px-2 py-1 flex items-center gap-1 shrink-0 cursor-pointer"
                title="Hide / Delete Listing"
              >
                <ShieldAlert className="w-3 h-3" />
                HIDE
              </button>
            )}
          </div>

          <p className="font-sans text-xs text-gray-300 leading-relaxed mb-3 line-clamp-2">
            {server.description}
          </p>
        </div>

        {/* Server IP Display and Copy IP Section */}
        <div className="flex flex-wrap items-center gap-2 mt-auto">
          {/* Address pill - Clicking anywhere copies the IP */}
          <div 
            onClick={handleCopyIP}
            className="flex-1 min-w-[140px] flex items-center bg-black border-2 border-zinc-700 hover:border-[#facc15] hover:bg-zinc-900 px-3 py-1.5 justify-between cursor-pointer transition-colors group/pill relative"
            title="Click to copy IP Address"
          >
            <span className="font-mono text-xs text-yellow-200 group-hover/pill:text-yellow-400 select-none truncate">
              {server.ip}
            </span>
            <div className="flex items-center gap-1.5 ml-2">
              {copied ? (
                <>
                  <span className="font-silkscreen text-[8px] text-green-400 uppercase font-bold tracking-tight animate-pulse">
                    COPIED!
                  </span>
                  <Check className="w-4 h-4 text-green-400 animate-bounce" />
                </>
              ) : (
                <Copy className="w-4 h-4 text-gray-400 group-hover/pill:text-white" />
              )}
            </div>
          </div>

          {/* Copy IP Action button */}
          <button
            onClick={handleCopyIP}
            className="mc-btn-yellow text-[10px] px-3.5 py-2 cursor-pointer shrink-0"
          >
            {copied ? "COPIED!" : "COPY IP"}
          </button>
        </div>
      </div>

      {/* Right Side Tags Block */}
      <div className="flex md:flex-col flex-wrap gap-1 md:w-32 justify-start md:items-end shrink-0 pt-1 border-t-2 md:border-t-0 border-dashed border-zinc-700 md:pl-3 md:border-l-2">
        {server.tags && server.tags.map((tag) => (
          <span
            key={tag}
            className={`font-silkscreen text-[8px] px-2 py-0.5 border-2 ${getTagColor(tag)} uppercase tracking-wider font-bold`}
          >
            {tag}
          </span>
        ))}
        {(!server.tags || server.tags.length === 0) && (
          <span className="font-silkscreen text-[8px] text-gray-500 italic">No Tags</span>
        )}
      </div>

      {/* Success Tooltip overlay absolute position when copied */}
      {copied && (
        <div className="absolute top-3 right-3 z-20 flex items-center justify-center font-press-start text-[8px] text-green-400 animate-fade-in">
          <div className="px-2.5 py-1.5 border-4 border-green-500 bg-[#1e1e1e] uppercase font-bold tracking-wider text-center shadow-[4px_4px_0px_0px_#000000]">
            [ COPIED IP! ]
          </div>
        </div>
      )}
    </div>
  );
}
