import React, { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { UserProfile } from "../types";
import { Clipboard, ListPlus, Compass, ArrowLeft, CheckCircle2, AlertTriangle, Image as ImageIcon } from "lucide-react";

interface SubmitFormProps {
  userProfile: UserProfile | null;
  onBack: () => void;
}

export default function SubmitForm({ userProfile, onBack }: SubmitFormProps) {
  const [title, setTitle] = useState("");
  const [ip, setIp] = useState("");
  const [description, setDescription] = useState("");
  const [iconUrl, setIconUrl] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const presetTags = ["SMP", "Skyblock", "Anarchy", "Factions", "Creative", "Minigames", "Hardcore", "Vanilla", "Modded", "PVP"];

  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      if (selectedTags.length >= 5) {
        alert("Maximum 5 tags allowed.");
        return;
      }
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleAddCustomTag = (e: React.FormEvent) => {
    e.preventDefault();
    const tag = customTag.trim().toUpperCase();
    if (!tag) return;
    if (tag.length > 15) {
      alert("Tag is too long (max 15 chars)");
      return;
    }
    if (selectedTags.includes(tag)) {
      setCustomTag("");
      return;
    }
    if (selectedTags.length >= 5) {
      alert("Maximum 5 tags allowed.");
      return;
    }
    setSelectedTags([...selectedTags, tag]);
    setCustomTag("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!userProfile) {
      setError("You must be logged in to submit a server!");
      return;
    }

    if (!title.trim() || !ip.trim() || !description.trim()) {
      setError("All required fields must be filled!");
      return;
    }

    setIsSubmitting(true);

    try {
      // Add server to Firestore with "pending" status
      const serversCol = collection(db, "servers");
      await addDoc(serversCol, {
        title: title.trim(),
        ip: ip.trim(),
        description: description.trim(),
        iconUrl: iconUrl.trim(),
        tags: selectedTags,
        status: "pending",
        submittedBy: userProfile.displayName,
        submittedByEmail: userProfile.email,
        submittedById: userProfile.uid,
        createdAt: serverTimestamp(),
      });

      setSuccess(true);
      // Reset Form fields
      setTitle("");
      setIp("");
      setDescription("");
      setIconUrl("");
      setSelectedTags([]);
    } catch (err: any) {
      console.error("Error submitting server:", err);
      setError(err.message || "Failed to submit server. Please check your network connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!userProfile) {
    return (
      <div className="max-w-xl mx-auto p-6 bg-[#2d2d2d] border-4 border-black text-center shadow-[6px_6px_0px_0px_#000000]">
        <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="font-press-start text-sm uppercase mb-2">ACCESS RESTRICTED</h3>
        <p className="font-silkscreen text-xs text-gray-400 mb-6">You must log in to submit a Minecraft server to the index.</p>
        <button onClick={onBack} className="mc-btn px-4 py-2 cursor-pointer text-xs">
          GO BACK HOME
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-[#2a2a2a] border-4 border-black shadow-[8px_8px_0px_0px_#000000] relative">
      
      {/* Back Button */}
      <button 
        onClick={onBack}
        className="mb-6 mc-btn text-xs px-3 py-1.5 flex items-center gap-1 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        BACK HOME
      </button>

      {success ? (
        <div className="text-center py-8 space-y-4 animate-fade-in">
          <CheckCircle2 className="w-16 h-16 text-green-400 mx-auto" />
          <h2 className="font-press-start text-sm uppercase text-[#facc15]">SUBMISSION RECEIVED!</h2>
          <div className="p-4 bg-black border-4 border-dashed border-[#555555] font-silkscreen text-xs text-gray-300 leading-relaxed max-w-md mx-auto">
            Your server has been submitted to the queue! Please wait for an admin to review and approve it.
          </div>
          <div className="pt-4 flex justify-center gap-4">
            <button 
              onClick={() => setSuccess(false)}
              className="mc-btn-yellow text-xs px-4 py-2.5 cursor-pointer"
            >
              SUBMIT ANOTHER
            </button>
            <button 
              onClick={onBack}
              className="mc-btn text-xs px-4 py-2.5 cursor-pointer"
            >
              BACK TO LISTINGS
            </button>
          </div>
        </div>
      ) : (
        <div>
          <div className="mb-6 text-center border-b-4 border-dashed border-[#555555] pb-4">
            <h2 className="font-press-start text-sm uppercase text-yellow-400 mb-2">
              ADD NEW MINECRAFT SERVER
            </h2>
            <p className="font-silkscreen text-[11px] text-gray-400">
              Submit your server to the public listings page. All submissions are moderated.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3 border-4 border-black bg-red-100 text-red-950 font-silkscreen text-xs flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-700 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Server Title */}
            <div>
              <label className="block font-silkscreen text-xs font-bold mb-2 text-[#facc15]">
                SERVER NAME *
              </label>
              <input
                id="submit-server-title"
                type="text"
                required
                maxLength={40}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Hypixel, SurvivalCraft, Parx SMP"
                className="w-full font-silkscreen text-xs bg-black text-white border-4 border-[#555555] p-2.5 focus:border-yellow-400 focus:outline-none"
              />
            </div>

            {/* Server IP */}
            <div>
              <label className="block font-silkscreen text-xs font-bold mb-2 text-[#facc15]">
                SERVER IP ADDRESS / DOMAIN *
              </label>
              <input
                id="submit-server-ip"
                type="text"
                required
                value={ip}
                onChange={(e) => setIp(e.target.value)}
                placeholder="e.g. play.hypixel.net or 192.168.1.100:25565"
                className="w-full font-silkscreen text-xs bg-black text-white border-4 border-[#555555] p-2.5 focus:border-yellow-400 focus:outline-none"
              />
            </div>

            {/* Server Icon URL */}
            <div>
              <label className="block font-silkscreen text-xs font-bold mb-2 text-[#facc15] flex items-center gap-1">
                <ImageIcon className="w-4 h-4" />
                SERVER ICON URL (OPTIONAL)
              </label>
              <input
                id="submit-server-icon"
                type="url"
                value={iconUrl}
                onChange={(e) => setIconUrl(e.target.value)}
                placeholder="e.g. https://example.com/icon.png"
                className="w-full font-silkscreen text-xs bg-black text-white border-4 border-[#555555] p-2.5 focus:border-yellow-400 focus:outline-none"
              />
              <p className="font-silkscreen text-[9px] text-gray-500 mt-1">
                Provide a URL directly to a square .PNG/.JPG server icon. If empty, a beautiful 3D blocky icon is used.
              </p>
            </div>

            {/* Detailed Description */}
            <div>
              <label className="block font-silkscreen text-xs font-bold mb-2 text-[#facc15]">
                SHORT SERVER DESCRIPTION *
              </label>
              <textarea
                id="submit-server-desc"
                required
                rows={3}
                maxLength={250}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe what makes your server unique! Limit: 250 characters."
                className="w-full font-sans text-xs bg-black text-white border-4 border-[#555555] p-2.5 focus:border-yellow-400 focus:outline-none resize-none"
              />
            </div>

            {/* Tags Selection */}
            <div>
              <label className="block font-silkscreen text-xs font-bold mb-2 text-[#facc15]">
                TAGS (CHOOSE UP TO 5)
              </label>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {presetTags.map((tag) => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleTagToggle(tag)}
                      className={`font-silkscreen text-[9px] px-2.5 py-1 border-2 border-black cursor-pointer transition-colors ${
                        isSelected 
                          ? "bg-yellow-400 text-black font-bold" 
                          : "bg-stone text-gray-400 hover:bg-[#555555] hover:text-white"
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>

              {/* Add Custom Tag */}
              <div className="flex gap-2 max-w-sm">
                <input
                  type="text"
                  maxLength={15}
                  value={customTag}
                  onChange={(e) => setCustomTag(e.target.value)}
                  placeholder="CUSTOM TAG"
                  className="flex-1 font-silkscreen text-[10px] bg-black text-white border-4 border-[#555555] px-2.5 py-1.5 focus:border-yellow-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddCustomTag}
                  className="mc-btn text-[10px] px-3.5 py-1.5 cursor-pointer"
                >
                  ADD
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              id="submit-server-btn"
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 mc-btn-yellow text-xs cursor-pointer disabled:opacity-50 mt-4 uppercase"
            >
              {isSubmitting ? "TRANSMITTING TO QUEUE..." : "SUBMIT SERVER"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
