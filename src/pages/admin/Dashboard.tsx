import StatsCard from "@/components/StatsCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { platformStats, mockJobs } from "@/data/mockData";
import { Users, Building2, Briefcase, TrendingUp, Brain } from "lucide-react";

const AdminDashboard = () => (
  <div className="container py-8 space-y-8">
    <div>
      <h1 className="font-heading text-3xl font-bold">Admin Dashboard</h1>
      <p className="text-muted-foreground mt-1">Platform-wide statistics and management</p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <StatsCard title="Total Students" value={platformStats.totalStudents.toLocaleString()} icon={Users} trend="+12% this month" />
      <StatsCard title="Companies" value={platformStats.totalCompanies.toLocaleString()} icon={Building2} trend="+5% this month" />
      <StatsCard title="Active Jobs" value={platformStats.totalJobs.toLocaleString()} icon={Briefcase} />
      <StatsCard title="Placements" value={platformStats.totalPlacements.toLocaleString()} icon={TrendingUp} />
      <StatsCard title="Avg Match Score" value={`${platformStats.avgMatchScore}%`} icon={Brain} />
    </div>

    <Card>
      <CardHeader><CardTitle className="font-heading">Recent Job Listings</CardTitle></CardHeader>
      <CardContent>
        <div className="space-y-3">
          {mockJobs.map(job => (
            <div key={job.id} className="flex items-center justify-between p-3 rounded-lg border text-sm">
              <div>
                <p className="font-medium font-heading">{job.title}</p>
                <p className="text-muted-foreground">{job.company} · {job.location}</p>
              </div>
              <p className="text-muted-foreground">{job.applicants} applicants</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  </div>
);

export default AdminDashboard;
