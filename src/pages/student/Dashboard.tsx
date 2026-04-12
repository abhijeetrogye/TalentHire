import StatsCard from "@/components/StatsCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { mockApplications, mockStudentProfile } from "@/data/mockData";
import { Briefcase, TrendingUp, FileText, Brain } from "lucide-react";

const statusColors: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  reviewing: "bg-info/10 text-info",
  interviewing: "bg-warning/10 text-warning",
  accepted: "bg-success/10 text-success",
  rejected: "bg-destructive/10 text-destructive",
};

const StudentDashboard = () => (
  <div className="container py-8 space-y-8">
    <div>
      <h1 className="font-heading text-3xl font-bold">Welcome back, {mockStudentProfile.name}</h1>
      <p className="text-muted-foreground mt-1">Here's your placement overview</p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsCard title="AI Placement Score" value={`${mockStudentProfile.placementScore}%`} icon={Brain} description="Based on your profile" trend="+3% this month" />
      <StatsCard title="Applications" value={mockApplications.length} icon={Briefcase} description="Total submitted" />
      <StatsCard title="Interviews" value={mockApplications.filter(a => a.status === "interviewing").length} icon={FileText} />
      <StatsCard title="Avg Match Score" value={`${Math.round(mockApplications.reduce((s, a) => s + a.matchScore, 0) / mockApplications.length)}%`} icon={TrendingUp} />
    </div>

    <Card>
      <CardHeader><CardTitle className="font-heading">Recent Applications</CardTitle></CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockApplications.map((app) => (
            <div key={app.id} className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors">
              <div>
                <p className="font-medium font-heading">{app.jobTitle}</p>
                <p className="text-sm text-muted-foreground">{app.company} · Applied {app.appliedAt}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">{app.matchScore}% match</span>
                <Badge className={statusColors[app.status]} variant="secondary">{app.status}</Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  </div>
);

export default StudentDashboard;
