import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { mockStudentProfile } from "@/data/mockData";
import { Upload, Brain } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const StudentProfile = () => {
  const [profile, setProfile] = useState(mockStudentProfile);
  const { toast } = useToast();

  const handleSave = () => toast({ title: "Profile updated successfully!" });

  return (
    <div className="container py-8 space-y-6 max-w-3xl">
      <h1 className="font-heading text-3xl font-bold">My Profile</h1>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-heading">AI Placement Score</CardTitle>
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-primary" />
              <span className="text-2xl font-bold text-primary">{profile.placementScore}%</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="w-full bg-muted rounded-full h-3">
            <div className="bg-primary h-3 rounded-full transition-all" style={{ width: `${profile.placementScore}%` }} />
          </div>
          <p className="text-sm text-muted-foreground mt-2">Based on your skills, CGPA, and experience</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="font-heading">Personal Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Full Name</Label><Input value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} /></div>
            <div><Label>Email</Label><Input value={profile.email} onChange={e => setProfile({...profile, email: e.target.value})} /></div>
            <div><Label>University</Label><Input value={profile.university} onChange={e => setProfile({...profile, university: e.target.value})} /></div>
            <div><Label>Degree</Label><Input value={profile.degree} onChange={e => setProfile({...profile, degree: e.target.value})} /></div>
            <div><Label>CGPA</Label><Input type="number" step="0.1" value={profile.cgpa} onChange={e => setProfile({...profile, cgpa: parseFloat(e.target.value)})} /></div>
            <div><Label>Experience</Label><Input value={profile.experience} onChange={e => setProfile({...profile, experience: e.target.value})} /></div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="font-heading">Skills</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {profile.skills.map(s => <Badge key={s} variant="secondary">{s}</Badge>)}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="font-heading">Resume</CardTitle></CardHeader>
        <CardContent>
          <div className="border-2 border-dashed rounded-lg p-8 text-center">
            <Upload className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground mb-3">Drag & drop your PDF resume or click to browse</p>
            <Button variant="outline" size="sm" onClick={() => toast({ title: "Resume upload is a demo feature" })}>
              Upload Resume
            </Button>
          </div>
        </CardContent>
      </Card>

      <Button className="w-full font-heading font-semibold" onClick={handleSave}>Save Profile</Button>
    </div>
  );
};

export default StudentProfile;
