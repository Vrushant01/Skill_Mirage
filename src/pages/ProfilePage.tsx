import React, { useEffect, useState, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { skillsList, jobTitles, cities } from "@/lib/mock-data";
import { User, Save, X, Search, Camera } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { authorizedFetch, API_BASE_URL } from "@/lib/api";

const ProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.fullName || "",
    username: user?.username || "",
    profilePicture: user?.avatar || "",
    city: user?.city || "",
    jobTitle: user?.jobTitle || "",
    experience: user?.experience || "",
    skills: user?.skills || [],
  });
  const [skillSearch, setSkillSearch] = useState("");
  const [showSkillDrop, setShowSkillDrop] = useState(false);

  const experienceOptions = ["0-1 years", "1-3 years", "3-5 years", "5-10 years", "10+ years"];

  const [jobSearch, setJobSearch] = useState("");
  const [citySearch, setCitySearch] = useState("");
  const [showJobDrop, setShowJobDrop] = useState(false);
  const [showCityDrop, setShowCityDrop] = useState(false);

  const filteredSkills = skillsList.filter(
    (s) => s.toLowerCase().includes(skillSearch.toLowerCase()) && !form.skills.includes(s)
  );
  const filteredJobs = jobTitles.filter((j) => j.toLowerCase().includes(jobSearch.toLowerCase()));
  const filteredCities = cities.filter((c) => c.toLowerCase().includes(citySearch.toLowerCase()));

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAvatarClick = () => {
    if (!editing) return;
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingAvatar(true);
      const token = localStorage.getItem("skillsmirage_token");
      const formData = new FormData();
      formData.append("avatar", file);

      const res = await fetch(`${API_BASE_URL}/api/profile/avatar`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || "Failed to upload profile picture");
      }

      const url = data.profilePicture || data.profile?.profilePicture || "";
      if (url) {
        setForm((prev) => ({ ...prev, profilePicture: url }));
        updateProfile({ avatar: url });
      }
      toast.success("Profile picture updated");
    } catch (err: any) {
      toast.error(err?.message || "Failed to upload profile picture");
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await authorizedFetch("/api/profile");
        if (data) {
          setForm((prev) => ({
            ...prev,
            profilePicture: data.profilePicture || prev.profilePicture,
            city: data.city || "",
            jobTitle: data.currentJobTitle || "",
            experience: data.experience || "",
            skills: Array.isArray(data.skills) ? data.skills : [],
          }));
          updateProfile({
            avatar: data.profilePicture || "",
            city: data.city || "",
            jobTitle: data.currentJobTitle || "",
            experience: data.experience || "",
            skills: Array.isArray(data.skills) ? data.skills : [],
          });
        }
      } catch {
        // ignore; profile will stay local-only
      }
    };
    loadProfile();
  }, [updateProfile]);

  const handleSave = async () => {
    try {
      const saved = await authorizedFetch("/api/profile", {
        method: "PUT",
        body: JSON.stringify({
          fullName: form.fullName,
          username: form.username,
          profilePicture: form.profilePicture,
          city: form.city,
          currentJobTitle: form.jobTitle,
          experience: form.experience,
          skills: form.skills,
        }),
      });

      const updatedProfile = saved.profile || saved;
      const updatedUser = saved.user;

      updateProfile({
        fullName: updatedUser?.fullName ?? form.fullName,
        username: updatedUser?.username ?? form.username,
        avatar: updatedProfile.profilePicture || form.profilePicture,
        city: updatedProfile.city || "",
        jobTitle: updatedProfile.currentJobTitle || "",
        experience: updatedProfile.experience || "",
        skills: Array.isArray(updatedProfile.skills) ? updatedProfile.skills : [],
      });

      setForm((prev) => ({
        ...prev,
        fullName: updatedUser?.fullName ?? prev.fullName,
        username: updatedUser?.username ?? prev.username,
        profilePicture: updatedProfile.profilePicture || prev.profilePicture,
        city: updatedProfile.city || "",
        jobTitle: updatedProfile.currentJobTitle || "",
        experience: updatedProfile.experience || "",
        skills: Array.isArray(updatedProfile.skills) ? updatedProfile.skills : [],
      }));

      setEditing(false);
      toast.success("Profile updated!");
    } catch (err: any) {
      toast.error(err?.message || "Failed to update profile");
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">Profile</h1>
          <p className="text-muted-foreground mt-1">Manage your account settings</p>
        </div>
        {!editing ? (
          <Button onClick={() => setEditing(true)}>Edit Profile</Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setEditing(false)}><X className="w-4 h-4 mr-1" /> Cancel</Button>
            <Button onClick={handleSave}><Save className="w-4 h-4 mr-1" /> Save</Button>
          </div>
        )}
      </div>

      <div className="glass-card rounded-xl p-6 space-y-6">
        {/* Avatar */}
        <div className="flex items-center gap-4">
          <div className="relative">
            <div
              className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden cursor-pointer"
              onClick={handleAvatarClick}
            >
              {form.profilePicture ? (
                <img
                  src={
                    form.profilePicture.startsWith("http")
                      ? form.profilePicture
                      : `${API_BASE_URL}${form.profilePicture}`
                  }
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-10 h-10 text-primary" />
              )}
            </div>
            {editing && (
              <button
                type="button"
                onClick={handleAvatarClick}
                className="absolute -right-1 -bottom-1 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow"
              >
                <Camera className="w-4 h-4" />
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
          <div>
            <div className="text-xl font-bold">{user?.fullName || "User"}</div>
            <div className="text-sm text-muted-foreground">@{user?.username || "user"}</div>
            <div className="text-sm text-muted-foreground">{user?.email}</div>
            {uploadingAvatar && (
              <div className="text-xs text-muted-foreground mt-1">Uploading picture...</div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Full Name</Label>
            {editing ? (
              <Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            ) : (
              <div className="h-10 flex items-center text-sm px-3 bg-muted/50 rounded-md">{user?.fullName || "—"}</div>
            )}
          </div>
          <div className="space-y-2">
            <Label>Username</Label>
            {editing ? (
              <Input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            ) : (
              <div className="h-10 flex items-center text-sm px-3 bg-muted/50 rounded-md">{user?.username || "—"}</div>
            )}
          </div>
          <div className="space-y-2">
            <Label>City</Label>
            {editing ? (
              <div className="relative">
                <Input
                  value={form.city || citySearch}
                  onChange={(e) => {
                    setCitySearch(e.target.value);
                    setForm((prev) => ({ ...prev, city: "" }));
                    setShowCityDrop(true);
                  }}
                  onFocus={() => setShowCityDrop(true)}
                  placeholder="Type your city..."
                />
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                {showCityDrop && filteredCities.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-popover border border-border rounded-lg shadow-lg max-h-40 overflow-y-auto">
                    {filteredCities.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setForm((prev) => ({ ...prev, city: c }));
                          setCitySearch("");
                          setShowCityDrop(false);
                        }}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors"
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="h-10 flex items-center text-sm px-3 bg-muted/50 rounded-md">
                {user?.city || "—"}
              </div>
            )}
          </div>
          <div className="space-y-2">
            <Label>Current Job Title</Label>
            {editing ? (
              <div className="relative">
                <Input
                  value={form.jobTitle || jobSearch}
                  onChange={(e) => {
                    setJobSearch(e.target.value);
                    setForm((prev) => ({ ...prev, jobTitle: "" }));
                    setShowJobDrop(true);
                  }}
                  onFocus={() => setShowJobDrop(true)}
                  placeholder="Type your job title..."
                />
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                {showJobDrop && filteredJobs.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-popover border border-border rounded-lg shadow-lg max-h-40 overflow-y-auto">
                    {filteredJobs.map((j) => (
                      <button
                        key={j}
                        type="button"
                        onClick={() => {
                          setForm((prev) => ({ ...prev, jobTitle: j }));
                          setJobSearch("");
                          setShowJobDrop(false);
                        }}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors"
                      >
                        {j}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="h-10 flex items-center text-sm px-3 bg-muted/50 rounded-md">
                {user?.jobTitle || "—"}
              </div>
            )}
          </div>
          <div className="space-y-2">
            <Label>Experience</Label>
            {editing ? (
              <select
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Select experience</option>
                {experienceOptions.map((exp) => (
                  <option key={exp} value={exp}>
                    {exp}
                  </option>
                ))}
              </select>
            ) : (
              <div className="h-10 flex items-center text-sm px-3 bg-muted/50 rounded-md">
                {user?.experience || "—"}
              </div>
            )}
          </div>
        </div>

        {/* Skills */}
        <div className="space-y-2">
          <Label>Skills</Label>
          {editing ? (
            <div className="relative mt-1 flex min-h-[2.5rem] items-center rounded-md border border-input bg-background px-2 py-1 text-sm focus-within:ring-2 focus-within:ring-ring">
              <div className="flex flex-wrap gap-1 flex-1">
                {form.skills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium"
                  >
                    {s}
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          skills: prev.skills.filter((x) => x !== s),
                        }))
                      }
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <input
                  value={skillSearch}
                  onChange={(e) => {
                    setSkillSearch(e.target.value);
                    setShowSkillDrop(true);
                  }}
                  onFocus={() => setShowSkillDrop(true)}
                  className="flex-1 min-w-[120px] bg-transparent outline-none placeholder:text-muted-foreground"
                  placeholder={form.skills.length === 0 ? "Type to add skills..." : ""}
                />
              </div>
              {showSkillDrop && filteredSkills.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-popover border border-border rounded-lg shadow-lg max-h-40 overflow-y-auto z-10">
                  {filteredSkills.slice(0, 8).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({ ...prev, skills: [...prev.skills, s] }));
                        setSkillSearch("");
                        setShowSkillDrop(false);
                      }}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-muted transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 mt-1">
              {form.skills.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium"
                >
                  {s}
                </span>
              ))}
              {form.skills.length === 0 && (
                <span className="text-sm text-muted-foreground">No skills added</span>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ProfilePage;
