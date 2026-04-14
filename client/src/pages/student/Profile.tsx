import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Upload, Brain, Loader2, GraduationCap, Briefcase, Code, AlertTriangle, CheckCircle, Info, Lightbulb, ChevronDown, ChevronUp, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import api from "@/api/axios";

const feedbackStyles: Record<string, { icon: any; color: string; bg: string }> = {
  warning: { icon: AlertTriangle, color: "text-amber-600", bg: "bg-amber-50 border-amber-200" },
  tip: { icon: Lightbulb, color: "text-blue-600", bg: "bg-blue-50 border-blue-200" },
  info: { icon: Info, color: "text-slate-600", bg: "bg-slate-50 border-slate-200" },
  success: { icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200" },
};

const StudentProfile = () => {
  const [profile, setProfile] = useState<any>({
    name: "",
    email: "",
    university: "",
    degree: "",
    cgpa: 0,
    experience: "",
    skills: [],
    placementScore: 0
  });

  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [scoreBreakdown, setScoreBreakdown] = useState<any>(null);
  const [showBreakdown, setShowBreakdown] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/students/me');
        if (res.data) {
          setProfile((prev: any) => ({
            ...prev,
            ...res.data,
            placementScore: res.data.predictedPlacementScore || 0,
            education: res.data.education?.length ? res.data.education[0] : prev.education
          }));
        }
      } catch (err) {
        console.error("Failed to fetch profile");
      }
    };
    fetchProfile();
  }, []);

  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleSave = async () => {
    try {
      await api.put('/students/me', profile);
      toast({ title: "Profile updated successfully!" });
    } catch (err) {
      toast({ title: "Update failed", variant: "destructive" });
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    
    if (file.type !== "application/pdf") {
      toast({ title: "Error", description: "Only PDF resumes are allowed", variant: "destructive" });
      return;
    }

    const formData = new FormData();
    formData.append("resume", file);
    formData.append("jobDescription", "Software Engineering roles requiring React Python Node");

    try {
      setIsUploading(true);

      // Save file physically to db/disk so companies can view it
      await api.post('/students/upload-resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      // Analyze skills (AI Service)
      const res = await api.post('/matching/analyze-resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const analysisData = res.data;
      setAiAnalysis(analysisData);
      
      const predictRes = await api.post('/matching/predict', {
        profileData: {
          skills: analysisData.extracted_skills,
          cgpa: profile.cgpa,
          experience: analysisData.experience_years || 0,
          projects: 3,
          certifications: 0,
          skillCategories: Object.keys(analysisData.categorized_skills || {}).length
        }
      });

      setScoreBreakdown(predictRes.data.breakdown);

      setProfile((prev: any) => ({
        ...prev,
        skills: [...new Set([...prev.skills, ...analysisData.extracted_skills])],
        placementScore: predictRes.data.employability_score
      }));

      toast({ title: "AI Analysis Complete", description: `Detected ${analysisData.extracted_skills.length} skills across ${Object.keys(analysisData.categorized_skills || {}).length} categories` });
    } catch (err) {
      toast({ title: "Error", description: "Failed to process resume. Is backend running?", variant: "destructive" });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 75) return "text-emerald-600";
    if (score >= 50) return "text-amber-600";
    return "text-red-500";
  };

  const downloadReport = () => {
    const skillsList = (profile.skills || []).join(', ');
    const feedbackList = (aiAnalysis?.feedback || []).map((f: any) => `• [${f.type}] ${f.message}`).join('\n');
    const breakdownLines = Object.entries(aiAnalysis?.score_breakdown || {}).map(([k, v]) => `${k}: ${v}%`).join('\n');

    const html = `
<!DOCTYPE html><html><head><title>AI Resume Report - ${profile.name}</title>
<style>body{font-family:Arial,sans-serif;max-width:700px;margin:40px auto;color:#333}
h1{color:#4f46e5;border-bottom:2px solid #4f46e5;padding-bottom:8px}
h2{color:#1e293b;margin-top:24px}
.score{font-size:48px;color:#4f46e5;font-weight:bold}
.badge{display:inline-block;background:#e0e7ff;color:#4338ca;padding:2px 10px;border-radius:12px;margin:3px;font-size:13px}
.feedback{padding:8px 12px;margin:6px 0;border-radius:6px;border:1px solid #e2e8f0;font-size:14px}
table{width:100%;border-collapse:collapse;margin:8px 0}
td{padding:6px 0;border-bottom:1px solid #f1f5f9}
td:last-child{text-align:right;font-weight:bold}
</style></head><body>
<h1>AI Resume Analysis Report</h1>
<p><strong>${profile.name}</strong> · ${profile.email || ''} · ${profile.university || ''}</p>
<p>Generated on ${new Date().toLocaleDateString()}</p>
<h2>Placement Score</h2>
<p class="score">${profile.placementScore}%</p>
${breakdownLines ? `<h2>Score Breakdown</h2><table>${Object.entries(aiAnalysis?.score_breakdown || {}).map(([k, v]) => `<tr><td>${k}</td><td>${v}%</td></tr>`).join('')}</table>` : ''}
<h2>Skills (${(profile.skills || []).length})</h2>
<div>${(profile.skills || []).map((s: string) => `<span class="badge">${s}</span>`).join(' ')}</div>
${feedbackList ? `<h2>AI Feedback</h2>${(aiAnalysis?.feedback || []).map((f: any) => `<div class="feedback"><strong>[${(f.type || '').toUpperCase()}]</strong> ${f.message}</div>`).join('')}` : ''}
<hr style="margin-top:32px"><p style="color:#94a3b8;font-size:12px">TalentHire AI · Powered by advanced resume analysis</p>
</body></html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const w = window.open(url, '_blank');
    if (w) {
      w.onload = () => { setTimeout(() => w.print(), 500); };
    }
  };

  return (
    <div className="container py-8 space-y-6 max-w-3xl">
      <h1 className="font-heading text-3xl font-bold">My Profile</h1>

      {/* AI Placement Score */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="font-heading">AI Placement Score</CardTitle>
              <CardDescription>Multi-dimensional employability analysis</CardDescription>
            </div>
            <div className="flex items-center gap-3">
              {aiAnalysis && (
                <Button size="sm" variant="outline" onClick={downloadReport}>
                  <Download className="h-4 w-4 mr-1" /> Report
                </Button>
              )}
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                <span className={`text-3xl font-bold ${getScoreColor(profile.placementScore)}`}>{profile.placementScore}%</span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="w-full bg-muted rounded-full h-3">
            <div className="bg-primary h-3 rounded-full transition-all duration-1000" style={{ width: `${profile.placementScore}%` }} />
          </div>

          {scoreBreakdown && (
            <>
              <Button variant="ghost" size="sm" className="w-full text-muted-foreground" onClick={() => setShowBreakdown(!showBreakdown)}>
                {showBreakdown ? <ChevronUp className="h-4 w-4 mr-1" /> : <ChevronDown className="h-4 w-4 mr-1" />}
                {showBreakdown ? "Hide" : "View"} Score Breakdown
              </Button>
              
              {showBreakdown && (
                <div className="space-y-3 pt-2">
                  {[
                    { label: "Technical Skills", key: "technical_skills", icon: Code },
                    { label: "Academic Performance", key: "academic", icon: GraduationCap },
                    { label: "Work Experience", key: "experience", icon: Briefcase },
                    { label: "Project Portfolio", key: "projects", icon: Brain },
                    { label: "Skill Diversity", key: "skill_diversity", icon: Brain },
                  ].map(dim => (
                    <div key={dim.key} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 text-muted-foreground">
                          <dim.icon className="h-3.5 w-3.5" />
                          {dim.label} ({Math.round(scoreBreakdown.weights[dim.key] * 100)}%)
                        </span>
                        <span className="font-medium">{scoreBreakdown[dim.key]}/100</span>
                      </div>
                      <Progress value={scoreBreakdown[dim.key]} className="h-2" />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* AI Feedback */}
      {aiAnalysis?.feedback && aiAnalysis.feedback.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-lg">AI Resume Feedback</CardTitle>
            <CardDescription>Actionable suggestions to improve your profile</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {aiAnalysis.feedback.map((item: any, i: number) => {
              const style = feedbackStyles[item.type] || feedbackStyles.info;
              const Icon = style.icon;
              return (
                <div key={i} className={`flex items-start gap-3 p-3 rounded-lg border ${style.bg}`}>
                  <Icon className={`h-5 w-5 mt-0.5 shrink-0 ${style.color}`} />
                  <div>
                    <p className={`font-semibold text-sm ${style.color}`}>{item.title}</p>
                    <p className="text-sm text-foreground/70 mt-0.5">{item.message}</p>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Personal Information */}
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

      {/* Skills — Categorized */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Skills</CardTitle>
          {aiAnalysis?.categorized_skills && (
            <CardDescription>{profile.skills.length} skills across {Object.keys(aiAnalysis.categorized_skills).length} categories</CardDescription>
          )}
        </CardHeader>
        <CardContent>
          {aiAnalysis?.categorized_skills ? (
            <div className="space-y-4">
              {Object.entries(aiAnalysis.categorized_skills).map(([category, skills]: [string, any]) => (
                <div key={category}>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{category}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {skills.map((s: string, i: number) => (
                      <Badge key={i} variant="secondary" className="capitalize">{s}</Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {profile.skills.length > 0 ? profile.skills.map((s: string, i: number) => <Badge key={i} variant="secondary">{s}</Badge>) : <span className="text-sm text-muted-foreground">Upload your resume to extract skills...</span>}
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI-Detected Metadata */}
      {aiAnalysis && (
        <Card>
          <CardHeader><CardTitle className="font-heading text-lg">AI-Detected Profile Data</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="p-3 rounded-lg bg-muted/50 text-center">
                <Briefcase className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                <p className="text-lg font-bold">{aiAnalysis.experience_years || 0}</p>
                <p className="text-xs text-muted-foreground">Years Experience</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50 text-center">
                <GraduationCap className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                <p className="text-sm font-bold">{aiAnalysis.education?.[0] || "N/A"}</p>
                <p className="text-xs text-muted-foreground">Education</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50 text-center">
                <Code className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                <p className="text-lg font-bold">{aiAnalysis.word_count || 0}</p>
                <p className="text-xs text-muted-foreground">Resume Words</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upload Resume */}
      <Card>
        <CardHeader><CardTitle className="font-heading">Upload Resume (AI Analysis)</CardTitle></CardHeader>
        <CardContent>
          <div className="border-2 border-dashed rounded-lg p-8 text-center relative overflow-hidden group hover:border-primary transition-colors cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <input type="file" ref={fileInputRef} className="hidden" accept="application/pdf" onChange={handleFileChange} disabled={isUploading} />
            {isUploading ? (
               <div className="flex flex-col items-center justify-center">
                 <Loader2 className="h-10 w-10 text-primary animate-spin mb-3" />
                 <p className="text-sm font-medium text-primary">AI is analyzing your resume...</p>
                 <p className="text-xs text-muted-foreground mt-1">Extracting skills, education, experience, and generating feedback</p>
               </div>
            ) : (
               <>
                 <Upload className="h-10 w-10 text-muted-foreground group-hover:text-primary mx-auto mb-3 transition-colors" />
                 <p className="text-sm font-medium text-foreground mb-1">Click to browse or drag PDF here</p>
                 <p className="text-xs text-muted-foreground">Advanced AI will parse skills, detect education, estimate experience, and generate personalized feedback</p>
               </>
            )}
          </div>
        </CardContent>
      </Card>

      <Button className="w-full font-heading font-semibold" onClick={handleSave}>Save Profile</Button>
    </div>
  );
};

export default StudentProfile;
