import React, { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  getDoc, 
  setDoc, 
  addDoc, 
  getDocs,
  deleteDoc,
  serverTimestamp 
} from "firebase/firestore";
import { auth, db } from "./firebase";
import { UserProfile, ServerSubmission, UserRole } from "./types";
import Header from "./components/Header";
import ServerCard from "./components/ServerCard";
import SubmitForm from "./components/SubmitForm";
import AdminDashboard from "./components/AdminDashboard";
import AuthModal from "./components/AuthModal";
import { Plus, ListFilter, Compass, Sparkles, BookOpen, User, HelpCircle } from "lucide-react";

export default function App() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [servers, setServers] = useState<ServerSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Navigation states
  const [activeTab, setActiveTab] = useState<"home" | "submit" | "dashboard">("home");
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("");

  // Listen to Auth State Changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const userRef = doc(db, "users", user.uid);
          const userSnap = await getDoc(userRef);
          
          let profile: UserProfile;
          const isOwnerEmail = user.email && user.email.toLowerCase() === "xxliamlimey@gmail.com";
          const autoRole: UserRole = isOwnerEmail ? "owner" : "user";

          if (userSnap.exists()) {
            const data = userSnap.data();
            profile = {
              uid: user.uid,
              email: data.email || user.email || "",
              displayName: data.displayName || user.displayName || "Steve",
              role: isOwnerEmail ? "owner" : (data.role || "user"),
              createdAt: data.createdAt ? data.createdAt.toDate() : new Date(),
            };

            // Keep owner synced
            if (isOwnerEmail && data.role !== "owner") {
              await setDoc(userRef, { role: "owner" }, { merge: true });
            }
          } else {
            profile = {
              uid: user.uid,
              email: user.email || "",
              displayName: user.displayName || user.email?.split("@")[0] || "Steve",
              role: autoRole,
              createdAt: new Date(),
            };
            await setDoc(userRef, {
              ...profile,
              createdAt: serverTimestamp(),
            });
          }
          setUserProfile(profile);
        } catch (err) {
          console.error("Error reading user profile:", err);
        }
      } else {
        setUserProfile(null);
      }
    });

    return () => unsubscribe();
  }, []);

  // Fetch Approved Servers Real-Time & Seed if Empty
  useEffect(() => {
    const q = query(
      collection(db, "servers"), 
      where("status", "==", "approved")
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const serverList: ServerSubmission[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        serverList.push({
          id: docSnap.id,
          title: data.title,
          description: data.description,
          tags: data.tags || [],
          ip: data.ip,
          iconUrl: data.iconUrl || "",
          status: data.status,
          submittedBy: data.submittedBy || "System",
          submittedByEmail: data.submittedByEmail || "system@minefindrr.com",
          createdAt: data.createdAt ? data.createdAt.toDate() : new Date(),
        });
      });

      // Seed if absolutely no servers exist anywhere (even pending) in collection
      if (serverList.length === 0) {
        const fullCol = await getDocs(collection(db, "servers"));
        if (fullCol.empty) {
          console.log("Seeding default servers to database...");
          await seedDefaultServers();
          return; // Let the next snapshot handle rendering
        }
      }

      setServers(serverList);
      setLoading(false);
    }, (error) => {
      console.error("Error loading approved servers:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Seed Default Minecraft Servers
  const seedDefaultServers = async () => {
    try {
      const defaultServers = [
        {
          title: "Hypixel Network",
          ip: "play.hypixel.net",
          description: "The largest Minecraft server network in the world, featuring custom gamemodes like SkyBlock, BedWars, SkyWars, Murder Mystery, and an active SMP community.",
          iconUrl: "https://images.unsplash.com/photo-1605899435973-ca2d1a8861cf?w=150&auto=format&fit=crop",
          tags: ["SMP", "SKYBLOCK", "MINIGAMES"],
          status: "approved",
          submittedBy: "Parx",
          submittedByEmail: "xxliamlimey@gmail.com",
          createdAt: serverTimestamp(),
        },
        {
          title: "Wynncraft RPG",
          ip: "play.wynncraft.com",
          description: "Wynncraft is the largest MMORPG server in Minecraft. It is a fully custom RPG with a massive 4000x4000 block map, level-ups, guilds, quests, and custom items.",
          iconUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=150&auto=format&fit=crop",
          tags: ["SMP", "MODDED"],
          status: "approved",
          submittedBy: "Parx",
          submittedByEmail: "xxliamlimey@gmail.com",
          createdAt: serverTimestamp(),
        },
        {
          title: "2b2t Anarchy",
          ip: "2b2t.org",
          description: "The oldest anarchy server in Minecraft. No rules, no admins, no hacks bans, and absolute freedom. Survive the hostile spawn area and explore decades of history.",
          iconUrl: "https://images.unsplash.com/photo-1595590424283-b8f17842773f?w=150&auto=format&fit=crop",
          tags: ["ANARCHY", "HARDCORE"],
          status: "approved",
          submittedBy: "Parx",
          submittedByEmail: "xxliamlimey@gmail.com",
          createdAt: serverTimestamp(),
        },
        {
          title: "CraftRealms Survival",
          ip: "play.craftrealms.com",
          description: "A peaceful, highly secure Towny & Economy Survival server featuring claims, custom seasons, a player-driven marketplace, and weekly community building events.",
          iconUrl: "https://images.unsplash.com/photo-1580234810907-b40315b76418?w=150&auto=format&fit=crop",
          tags: ["SMP", "VANILLA"],
          status: "approved",
          submittedBy: "Parx",
          submittedByEmail: "xxliamlimey@gmail.com",
          createdAt: serverTimestamp(),
        }
      ];

      for (const s of defaultServers) {
        await addDoc(collection(db, "servers"), s);
      }
    } catch (err) {
      console.error("Error seeding default servers:", err);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUserProfile(null);
      setActiveTab("home");
    } catch (err) {
      console.error("Error signing out:", err);
    }
  };

  // Admin / Moderator action to hide/delete a server listing directly from home page
  const handleDeleteServer = async (serverId: string) => {
    try {
      const serverRef = doc(db, "servers", serverId);
      await deleteDoc(serverRef);
    } catch (err) {
      console.error("Error hiding/deleting server:", err);
      alert("Failed to remove server listing.");
    }
  };

  // Filter & Search Logic
  const filteredServers = servers.filter((s) => {
    const matchesSearch = 
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (s.tags && s.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())));
    
    const matchesTag = 
      !selectedTag || 
      (s.tags && s.tags.some(t => t.toUpperCase() === selectedTag.toUpperCase()));

    return matchesSearch && matchesTag;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#161616] selection:bg-[#facc15] selection:text-black">
      
      {/* Dynamic Header Component */}
      <Header
        userProfile={userProfile}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onAddServerClick={() => {
          if (!userProfile) {
            setIsAuthOpen(true);
          } else {
            setActiveTab("submit");
          }
        }}
        onDashboardClick={() => setActiveTab("dashboard")}
        onLogoClick={() => {
          setActiveTab("home");
          setSelectedTag("");
          setSearchQuery("");
        }}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedTag={selectedTag}
        setSelectedTag={(tag) => {
          setActiveTab("home");
          setSelectedTag(tag === "All" ? "" : tag);
        }}
      />

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 sm:px-6 relative z-10">
        
        {activeTab === "home" && (
          <div className="space-y-8 animate-fade-in">
            {/* Hero Banner Area */}
            <div className="relative overflow-hidden pixel-panel bg-stone p-6 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between gap-6">
              
              {/* Background Dirt Tiling simulation using subtle overlay */}
              <div className="absolute inset-0 opacity-15 bg-dirt pointer-events-none"></div>

              <div className="space-y-4 max-w-xl relative z-10">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-black/40 border-2 border-black font-silkscreen text-[9px] text-[#facc15]">
                  <Sparkles className="w-3.5 h-3.5" />
                  THE ULTIMATE SERVER INDEX
                </div>
                <h2 className="font-press-start text-sm sm:text-base md:text-lg text-white leading-normal uppercase text-shadow-md">
                  Find Your Next <span className="text-yellow-400">Blocky Sandbox</span> Adventure!
                </h2>
                <p className="font-sans text-xs text-gray-200 leading-relaxed">
                  Join a community of adventurers. Discover high-performing, verified Minecraft servers from around the world. Copy IP addresses with a single click, filter by gamemodes, and submit your own builds to get noticed instantly!
                </p>
              </div>

              {/* Quick Actions Panel */}
              <div className="w-full md:w-auto shrink-0 flex flex-col gap-3 relative z-10">
                <button
                  id="hero-add-server-btn"
                  onClick={() => {
                    if (!userProfile) {
                      setIsAuthOpen(true);
                    } else {
                      setActiveTab("submit");
                    }
                  }}
                  className="w-full md:w-56 py-3.5 mc-btn-yellow text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 shrink-0" />
                  ADD A SERVER
                </button>
                <div className="p-3 bg-black/50 border-2 border-zinc-700 font-silkscreen text-[9px] text-center text-gray-400">
                  {servers.length} SERVERS ONLINE IN INDEX
                </div>
              </div>
            </div>

            {/* Server Directory Grid Section */}
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-4 border-dashed border-zinc-700 pb-3">
                <div className="flex items-center gap-2">
                  <ListFilter className="w-5 h-5 text-yellow-400" />
                  <h3 className="font-press-start text-xs uppercase text-yellow-400">
                    {selectedTag ? `${selectedTag} Servers` : "All Server Listings"}
                  </h3>
                </div>
                {searchQuery && (
                  <p className="font-silkscreen text-[10px] text-gray-500">
                    Filtering for: "{searchQuery}"
                  </p>
                )}
              </div>

              {loading ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-yellow-400 border-t-transparent"></div>
                  <p className="font-silkscreen text-xs text-gray-400 mt-4">Consulting map coordinates...</p>
                </div>
              ) : filteredServers.length === 0 ? (
                <div className="text-center py-16 pixel-panel bg-stone/40 border-4 border-[#333333]">
                  <HelpCircle className="w-12 h-12 text-zinc-500 mx-auto mb-3" />
                  <p className="font-press-start text-[10px] text-gray-400 uppercase">No matching servers found</p>
                  <p className="font-silkscreen text-xs text-gray-500 mt-2">Try adjusting your search criteria or tags.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {filteredServers.map((server) => (
                    <ServerCard
                      key={server.id}
                      server={server}
                      userProfile={userProfile}
                      onDeleteServer={handleDeleteServer}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab: Server Submission Form */}
        {activeTab === "submit" && (
          <div className="animate-fade-in">
            <SubmitForm
              userProfile={userProfile}
              onBack={() => setActiveTab("home")}
            />
          </div>
        )}

        {/* Tab: Admin & Management Dashboard */}
        {activeTab === "dashboard" && (
          <div className="animate-fade-in">
            <AdminDashboard
              userProfile={userProfile}
              onBack={() => setActiveTab("home")}
            />
          </div>
        )}

      </main>

      {/* Footer Area */}
      <footer className="w-full bg-[#1e1e1e] border-t-8 border-black py-8 px-4 text-center text-gray-500 relative z-20">
        <div className="max-w-7xl mx-auto space-y-3">
          <p className="font-press-start text-[10px] text-yellow-500 uppercase tracking-wide">
            MINER'S COMPASS &copy; {new Date().getFullYear()}
          </p>
          <p className="font-silkscreen text-xs text-gray-400 leading-normal">
            MineFindrr is an independent Minecraft server directory and search index. All copyrights belong to Mojang AB.
          </p>
          <div className="pt-2 border-t border-dashed border-[#333333] max-w-sm mx-auto">
            <p className="font-silkscreen text-xs text-gray-300">
              Made by Parx
            </p>
          </div>
        </div>
      </footer>

      {/* Authenticator Modal Dialog */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={(profile) => {
          setUserProfile(profile);
          setActiveTab("home");
        }}
      />
    </div>
  );
}
