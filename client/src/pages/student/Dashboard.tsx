import { useState, useEffect } from "react";
import StatsCard from "@/components/StatsCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Briefcase, TrendingUp, FileText, Brain, Loader2, Upload, Search, ArrowRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Link } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import api from "@/api/axios";

const STATUS_COLORS: Record<string, string> = {
  pending: "#94a3b8",
  reviewing: "#3b82f6",
  interviewing: "#f59e0b",
  accepted: "#22c55e",
  rejected: "#ef4444",
};

const statusBadge: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  reviewing: "bg-info/10 text-info",
  interviewing: "bg-warning/10 text-warning",
  accepted: "bg-success/10 text-success",
  rejected: "bg-destructive/10 text-destructive",
};

const StudentDashboard = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appsRes, profileRes] = await Promise.all([
          api.get('/applications').catch(() => ({ data: [] })),
          api.get('/students/me').catch(() => ({ data: null }))
        ]);
        setApplications(appsRes.data);
        setProfile(profileRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  const interviewCount = applications.filter(a => a.status?.toLowerCase() === "interviewing").length;
  const avgMatch = applications.length
    ? Math.round(applications.reduce((s: number, a: any) => s + (a.aiMatchScore || 0), 0) / applications.length)
    : 0;

  // Pie chart data
  const statusCounts: Record<string, number> = {};
  applications.forEach(a => {
    const s = (a.status || "pending").toLowerCase();
    statusCounts[s] = (statusCounts[s] || 0) + 1;
  });
  const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

  // Bar chart — monthly applications
  const monthlyData: Record<string, number> = {};
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  applications.forEach(a => {
    const d = new Date(a.createdAt);
    const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    monthlyData[key] = (monthlyData[key] || 0) + 1;
  });
  const barData = Object.entries(monthlyData).slice(-6).map(([month, count]) => ({ month, count }));

  return (
    <div className="container py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">Welcome back, {user?.name || 'Student'}</h1>
          <p className="text-muted-foreground mt-1">Here's your placement overview</p>
        </div>
        <div className="flex gap-2">
          <Link to="/student/profile"><Button variant="outline" size="sm"><Upload className="h-4 w-4 mr-1" /> Upload Resume</Button></Link>
          <Link to="/student/jobs"><Button size="sm"><Search className="h-4 w-4 mr-1" /> Browse Jobs</Button></Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="AI Placement Score" value={`${profile?.predictedPlacementScore || 0}%`} icon={Brain} description="Based on your profile" />
        <StatsCard title="Applications" value={applications.length} icon={Briefcase} description="Total submitted" />
        <StatsCard title="Interviews" value={interviewCount} icon={FileText} />
        <StatsCard title="Avg Match Score" value={`${avgMatch}%`} icon={TrendingUp} />
      </div>

      {/* Profile Completeness */}
      {(() => {
        const checks = [
          { label: "Name", done: !!profile?.name },
          { label: "Email", done: !!profile?.email },
          { label: "University", done: !!profile?.university },
          { label: "CGPA", done: (profile?.cgpa || 0) > 0 },
          { label: "Skills", done: (profile?.skills?.length || 0) > 0 },
          { label: "Resume Uploaded", done: !!profile?.resumeUrl },
        ];
        const completed = checks.filter(c => c.done).length;
        const pct = Math.round((completed / checks.length) * 100);
        if (pct >= 100) return null;
        return (
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium">Profile Completeness</p>
                <span className="text-sm font-bold text-primary">{pct}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2.5 mb-3">
                <div className="bg-primary h-2.5 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex flex-wrap gap-2">
                {checks.map(c => (
                  <span key={c.label} className={`text-xs px-2 py-0.5 rounded-full ${c.done ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'}`}>
                    {c.done ? '✓' : '○'} {c.label}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })()}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-base">Application Status Distribution</CardTitle>
            <CardDescription>Breakdown of your application pipeline</CardDescription>
          </CardHeader>
          <CardContent>
            {pieData.length > 0 ? (
              <div className="flex items-center gap-6">
                <ResponsiveContainer width="50%" height={180}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" outerRadius={70} innerRadius={40} dataKey="value" strokeWidth={2}>
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={STATUS_COLORS[entry.name] || "#94a3b8"} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {pieData.map(entry => (
                    <div key={entry.name} className="flex items-center gap-2 text-sm">
                      <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: STATUS_COLORS[entry.name] || "#94a3b8" }} />
                      <span className="capitalize text-muted-foreground">{entry.name}</span>
                      <span className="font-bold ml-auto">{entry.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-8 text-sm">No applications yet</p>
            )}
          </CardContent>
        </Card>

        {/* Monthly Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-base">Application Trend</CardTitle>
            <CardDescription>Applications submitted per month</CardDescription>
          </CardHeader>
          <CardContent>
            {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground text-center py-8 text-sm">No data yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Applications */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-heading">Recent Applications</CardTitle>
          <Link to="/student/applications"><Button variant="ghost" size="sm">View All <ArrowRight className="h-4 w-4 ml-1" /></Button></Link>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {applications.length === 0 && (
              <p className="text-muted-foreground text-center py-4">No applications yet. Start browsing jobs!</p>
            )}
            {applications.slice(0, 5).map((app: any) => (
              <div key={app._id} className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/30 transition-colors">
                <div>
                  <p className="font-medium font-heading">{app.job?.title || 'Unknown Job'}</p>
                  <p className="text-sm text-muted-foreground">{app.job?.company?.name || 'Unknown Company'} · {new Date(app.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-primary">{app.aiMatchScore || 0}%</span>
                  <Badge className={statusBadge[app.status?.toLowerCase()] || statusBadge.pending} variant="secondary">{app.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StudentDashboard;
