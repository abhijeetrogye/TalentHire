import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, MapPin, Factory, Loader2, Save, Globe, Linkedin, Users, Upload, Camera } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import api from "@/api/axios";

const CompanyProfile = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState({
    name: "",
    industry: "",
    location: "",
    description: "",
    website: "",
    linkedin: "",
    logoUrl: "",
    employeeCount: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get("/companies/me");
        setProfile({
          name: res.data.name || "",
          industry: res.data.industry || "",
          location: res.data.location || "",
          description: res.data.description || "",
          website: res.data.website || "",
          linkedin: res.data.linkedin || "",
          logoUrl: res.data.logoUrl || "",
          employeeCount: res.data.employeeCount || "",
        });
      } catch (err: any) {
        if (err.response?.status === 404) {
          setIsNew(true);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await api.post("/messages/upload", formData);
      setProfile({ ...profile, logoUrl: res.data.mediaUrl });
      toast({ title: "Logo uploaded!" });
    } catch {
      toast({ title: "Upload failed", variant: "destructive" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/companies/me", profile);
      toast({ title: isNew ? "Profile created!" : "Profile updated!" });
      setIsNew(false);
    } catch (err) {
      toast({ title: "Error saving profile", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-6 max-w-3xl">
      <div>
        <h1 className="font-heading text-3xl font-bold">Company Profile</h1>
        <p className="text-muted-foreground mt-1">
          {isNew ? "Set up your company profile to start hiring" : "Manage your company information"}
        </p>
      </div>

      {/* Logo + Name Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-6">
            <div className="relative group">
              <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
              {profile.logoUrl ? (
                <img src={`http://localhost:5000${profile.logoUrl}`} alt="Company Logo" className="h-20 w-20 rounded-xl object-cover border" />
              ) : (
                <div className="h-20 w-20 rounded-xl bg-primary/10 flex items-center justify-center border-2 border-dashed border-primary/30">
                  <Building2 className="h-8 w-8 text-primary/40" />
                </div>
              )}
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="absolute inset-0 bg-black/40 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
              >
                <Camera className="h-5 w-5 text-white" />
              </button>
            </div>
            <div className="flex-1">
              <h2 className="font-heading text-xl font-bold">{profile.name || "Your Company"}</h2>
              <p className="text-sm text-muted-foreground">{profile.industry || "Industry"} · {profile.location || "Location"}</p>
              {profile.website && (
                <a href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center gap-1 mt-1">
                  <Globe className="h-3 w-3" /> {profile.website}
                </a>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            Company Information
          </CardTitle>
          <CardDescription>This information will be visible to job applicants</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label htmlFor="name">Company Name *</Label>
              <Input
                id="name"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                placeholder="e.g. TechCorp Solutions"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="industry" className="flex items-center gap-1">
                  <Factory className="h-3.5 w-3.5" /> Industry *
                </Label>
                <Input
                  id="industry"
                  value={profile.industry}
                  onChange={(e) => setProfile({ ...profile, industry: e.target.value })}
                  placeholder="e.g. Information Technology"
                  required
                />
              </div>
              <div>
                <Label htmlFor="location" className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> Location *
                </Label>
                <Input
                  id="location"
                  value={profile.location}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                  placeholder="e.g. Bangalore, India"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="flex items-center gap-1"><Globe className="h-3.5 w-3.5" /> Website</Label>
                <Input
                  value={profile.website}
                  onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                  placeholder="https://yourcompany.com"
                />
              </div>
              <div>
                <Label className="flex items-center gap-1"><Linkedin className="h-3.5 w-3.5" /> LinkedIn</Label>
                <Input
                  value={profile.linkedin}
                  onChange={(e) => setProfile({ ...profile, linkedin: e.target.value })}
                  placeholder="https://linkedin.com/company/..."
                />
              </div>
            </div>

            <div>
              <Label className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> Company Size</Label>
              <Select value={profile.employeeCount} onValueChange={(v) => setProfile({ ...profile, employeeCount: v })}>
                <SelectTrigger><SelectValue placeholder="Select company size" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-10">1-10 employees</SelectItem>
                  <SelectItem value="11-50">11-50 employees</SelectItem>
                  <SelectItem value="51-200">51-200 employees</SelectItem>
                  <SelectItem value="201-500">201-500 employees</SelectItem>
                  <SelectItem value="501-1000">501-1000 employees</SelectItem>
                  <SelectItem value="1000+">1000+ employees</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="description">Company Description</Label>
              <Textarea
                id="description"
                value={profile.description}
                onChange={(e) => setProfile({ ...profile, description: e.target.value })}
                placeholder="Tell candidates about your company, culture, and what makes you a great place to work..."
                rows={5}
              />
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Logged in as:</span>
              <span className="font-medium">{user?.email}</span>
            </div>

            <Button type="submit" disabled={saving} className="w-full md:w-auto">
              {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
              {isNew ? "Create Profile" : "Save Changes"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default CompanyProfile;
