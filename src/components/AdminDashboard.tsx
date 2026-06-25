import React, { useState, useEffect } from "react";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc,
  getDocs
} from "firebase/firestore";
import { db } from "../firebase";
import { UserProfile, ServerSubmission, UserRole } from "../types";
import { Shield, Check, Trash, Search, ArrowLeft, Users, ShieldAlert, BadgeHelp } from "lucide-react";

interface AdminDashboardProps {
  userProfile: UserProfile | null;
  onBack: () => void;
}

export default function AdminDashboard({ userProfile, onBack }: AdminDashboardProps) {
  const [pendingServers, setPendingServers] = useState<ServerSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Role assignment state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<UserProfile[]>([]);
  const [searching, setSearching] = useState(false);
  const [roleMessage, setRoleMessage] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole>("manager");

  // Fetch Pending Queue Real-Time
  useEffect(() => {
    if (!userProfile) return;
    
    const q = query(
      collection(db, "servers"), 
      where("status", "==", "pending")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const servers: ServerSubmission[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        servers.push({
          id: docSnap.id,
          title: data.title,
          description: data.description,
          tags: data.tags || [],
          ip: data.ip,
          iconUrl: data.iconUrl || "",
          status: data.status,
          submittedBy: data.submittedBy || "Unknown",
          submittedByEmail: data.submittedByEmail || "Unknown",
          createdAt: data.createdAt ? data.createdAt.toDate() : new Date(),
        });
      });
      setPendingServers(servers);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching pending servers:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userProfile]);

  const handleApprove = async (serverId: string) => {
    try {
      const serverRef = doc(db, "servers", serverId);
      await updateDoc(serverRef, {
        status: "approved"
      });
    } catch (err) {
      console.error("Error approving server:", err);
      alert("Failed to approve server. Try again.");
    }
  };

  const handleDeny = async (serverId: string) => {
    try {
      const serverRef = doc(db, "servers", serverId);
      await deleteDoc(serverRef);
    } catch (err) {
      console.error("Error denying server:", err);
      alert("Failed to delete server. Try again.");
    }
  };

  // Role Assignment search logic (Owner only)
  const handleUserSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setRoleMessage("");
    if (!searchQuery.trim()) return;

    setSearching(true);
    try {
      const usersCol = collection(db, "users");
      const results: UserProfile[] = [];

      // Search by email
      const qEmail = query(usersCol, where("email", "==", searchQuery.trim()));
      const snapEmail = await getDocs(qEmail);
      snapEmail.forEach((docSnap) => {
        const d = docSnap.data();
        results.push({
          uid: docSnap.id,
          email: d.email || "",
          displayName: d.displayName || "",
          role: d.role || "user",
          createdAt: d.createdAt ? d.createdAt.toDate() : new Date(),
        });
      });

      // Search by displayName if no results yet (case sensitive fallback)
      if (results.length === 0) {
        const qName = query(usersCol, where("displayName", "==", searchQuery.trim()));
        const snapName = await getDocs(qName);
        snapName.forEach((docSnap) => {
          const d = docSnap.data();
          results.push({
            uid: docSnap.id,
            email: d.email || "",
            displayName: d.displayName || "",
            role: d.role || "user",
            createdAt: d.createdAt ? d.createdAt.toDate() : new Date(),
          });
        });
      }

      setSearchResults(results);
      if (results.length === 0) {
        setRoleMessage("No users found matching that exact email or username.");
      }
    } catch (err) {
      console.error("Error searching users:", err);
      setRoleMessage("Error querying the users database.");
    } finally {
      setSearching(false);
    }
  };

  const handleUpdateRole = async (targetUid: string, role: UserRole) => {
    setRoleMessage("");
    try {
      const userRef = doc(db, "users", targetUid);
      await updateDoc(userRef, { role });
      
      // Update local state results
      setSearchResults(prev => 
        prev.map(u => u.uid === targetUid ? { ...u, role } : u)
      );

      setRoleMessage(`Successfully updated role to ${role}!`);
    } catch (err) {
      console.error("Error updating user role:", err);
      setRoleMessage("Failed to update user role. Permissions error.");
    }
  };

  // Auth Guard
  const isAuthorized = userProfile && (userProfile.role === "owner" || userProfile.role === "admin" || userProfile.role === "manager");

  if (!isAuthorized) {
    return (
      <div className="max-w-xl mx-auto p-6 bg-[#2d2d2d] border-4 border-black text-center shadow-[6px_6px_0px_0px_#000000]">
        <ShieldAlert className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="font-press-start text-sm uppercase mb-2">ACCESS VIOLATION</h3>
        <p className="font-silkscreen text-xs text-gray-400 mb-6">This terminal is restricted to server moderators and creators.</p>
        <button onClick={onBack} className="mc-btn px-4 py-2 cursor-pointer text-xs">
          GO BACK HOME
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-4">
      
      {/* Header and Back Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#2a2a2a] p-4 border-4 border-black shadow-[6px_6px_0px_0px_#000000]">
        <div className="flex items-center gap-3">
          <Shield className="w-8 h-8 text-yellow-400" />
          <div>
            <h2 className="font-press-start text-xs sm:text-sm uppercase text-yellow-400">MineFindrr Control Panel</h2>
            <p className="font-silkscreen text-[10px] text-gray-400">Role: <span className="text-white uppercase">{userProfile?.role}</span></p>
          </div>
        </div>
        <button onClick={onBack} className="mc-btn text-xs px-3 py-1.5 flex items-center gap-1 cursor-pointer">
          <ArrowLeft className="w-4 h-4" />
          BACK HOME
        </button>
      </div>

      {/* Grid Layout: Pending queue and Role assignment */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Pending Queue (Takes up 2 cols on lg) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-[#2a2a2a] p-4 border-4 border-black shadow-[6px_6px_0px_0px_#000000]">
            <h3 className="font-press-start text-[11px] uppercase text-[#facc15] border-b-4 border-dashed border-[#555555] pb-2 mb-4">
              Pending Queue ({pendingServers.length})
            </h3>

            {loading ? (
              <p className="font-silkscreen text-xs text-center py-8 text-gray-400">Loading pending applications...</p>
            ) : pendingServers.length === 0 ? (
              <div className="text-center py-8 space-y-2">
                <BadgeHelp className="w-10 h-10 text-gray-500 mx-auto" />
                <p className="font-silkscreen text-xs text-gray-400 font-bold uppercase">No pending submissions!</p>
                <p className="font-silkscreen text-[10px] text-gray-500">All submitted servers are approved or processed.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingServers.map((server) => (
                  <div 
                    key={server.id} 
                    className="p-4 bg-[#1f1f1f] border-4 border-black space-y-4"
                  >
                    {/* Server details */}
                    <div className="flex gap-3">
                      <div className="w-12 h-12 shrink-0 border-2 border-black bg-stone flex items-center justify-center relative">
                        {server.iconUrl ? (
                          <img src={server.iconUrl} alt={server.title} className="w-full h-full object-cover" />
                        ) : (
                          <span className="font-press-start text-[12px]">{server.title.substring(0, 2).toUpperCase()}</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-press-start text-[11px] text-yellow-300 truncate uppercase">{server.title}</h4>
                        <p className="font-mono text-xs text-[#a3e635] truncate">{server.ip}</p>
                      </div>
                    </div>

                    <div className="text-xs space-y-2 font-sans text-gray-300">
                      <p className="italic leading-relaxed">{server.description}</p>
                      
                      {/* Tags */}
                      <div className="flex flex-wrap gap-1 pt-1">
                        {server.tags && server.tags.map((t) => (
                          <span key={t} className="font-silkscreen text-[8px] bg-[#333333] border border-black px-1.5 py-0.5 uppercase text-gray-100 font-bold">
                            {t}
                          </span>
                        ))}
                      </div>

                      {/* Submitter info */}
                      <div className="font-mono text-[9px] text-gray-500 border-t border-dashed border-[#444444] pt-1.5 flex flex-wrap justify-between gap-1">
                        <span>BY: {server.submittedBy} ({server.submittedByEmail})</span>
                        <span>DATE: {server.createdAt.toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2 border-t-2 border-black pt-2">
                      <button 
                        onClick={() => handleApprove(server.id)}
                        className="flex-1 py-2 mc-btn-green text-[10px] flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-4 h-4 shrink-0" />
                        APPROVE
                      </button>
                      <button 
                        onClick={() => {
                          if (window.confirm(`Delete and deny the server submission "${server.title}"?`)) {
                            handleDeny(server.id);
                          }
                        }}
                        className="flex-1 py-2 mc-btn-red text-[10px] flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Trash className="w-4 h-4 shrink-0" />
                        DENY
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Role Assignment (Owner Only) */}
        <div className="space-y-4">
          <div className="bg-[#2a2a2a] p-4 border-4 border-black shadow-[6px_6px_0px_0px_#000000]">
            <h3 className="font-press-start text-[11px] uppercase text-[#facc15] border-b-4 border-dashed border-[#555555] pb-2 mb-4 flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              Role Assignment
            </h3>

            {userProfile?.role !== "owner" ? (
              <div className="p-3 bg-stone border-4 border-black font-silkscreen text-[10px] text-gray-500 text-center uppercase font-bold leading-normal">
                ONLY PRE-CONFIGURED SITE CREATOR (Parx) CAN CHANGE USER ROLES.
              </div>
            ) : (
              <div className="space-y-4">
                <p className="font-silkscreen text-[10px] text-gray-400">
                  Search a registered user by email or exact username to promote them to Administrator or Manager.
                </p>

                {/* Search Box */}
                <form onSubmit={handleUserSearch} className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="email / username"
                    className="flex-1 font-silkscreen text-[10px] bg-black text-white border-4 border-[#555555] px-2 py-1.5 focus:border-yellow-400 focus:outline-none"
                  />
                  <button 
                    type="submit" 
                    className="mc-btn px-3 py-1.5 cursor-pointer"
                    disabled={searching}
                  >
                    <Search className="w-4 h-4" />
                  </button>
                </form>

                {roleMessage && (
                  <p className="p-2 bg-[#1f1f1f] font-silkscreen text-[9px] text-yellow-300 border-2 border-black">
                    {roleMessage}
                  </p>
                )}

                {/* Results List */}
                {searchResults.length > 0 && (
                  <div className="space-y-3 pt-2">
                    {searchResults.map((user) => (
                      <div key={user.uid} className="p-3 bg-[#111111] border-2 border-zinc-700 text-xs">
                        <p className="font-silkscreen text-white font-bold truncate">{user.displayName}</p>
                        <p className="font-mono text-[9px] text-gray-400 truncate mb-2">{user.email}</p>
                        <div className="flex items-center justify-between border-t border-[#333333] pt-2">
                          <span className="font-silkscreen text-[9px] text-yellow-500 font-bold">ROLE: {user.role.toUpperCase()}</span>
                          
                          {/* Role selector dropdown */}
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => handleUpdateRole(user.uid, "manager")}
                              className={`font-silkscreen text-[8px] px-2 py-1 border-2 border-black cursor-pointer ${
                                user.role === "manager" ? "bg-blue-600 text-white" : "bg-stone text-gray-400 hover:bg-[#555555]"
                              }`}
                            >
                              MGR
                            </button>
                            <button
                              onClick={() => handleUpdateRole(user.uid, "admin")}
                              className={`font-silkscreen text-[8px] px-2 py-1 border-2 border-black cursor-pointer ${
                                user.role === "admin" ? "bg-red-600 text-white" : "bg-stone text-gray-400 hover:bg-[#555555]"
                              }`}
                            >
                              ADM
                            </button>
                            <button
                              onClick={() => handleUpdateRole(user.uid, "user")}
                              className={`font-silkscreen text-[8px] px-2 py-1 border-2 border-black cursor-pointer ${
                                user.role === "user" ? "bg-green-600 text-white" : "bg-stone text-gray-400 hover:bg-[#555555]"
                              }`}
                            >
                              USR
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
