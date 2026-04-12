import StatsCard from "@/components/StatsCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { mockJobs } from "@/data/mockData";
import { Briefcase, Users, FileText, TrendingUp } from "lucide-react";

const CompanyDashboard = () => {
  const companyJobs = mockJobs.filter(j => j.company === "TechCorp");
  const totalApplicants = companyJobs.reduce((s, j) => s + j.applicants, 0);

  return (
    <div className="container py-8 space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold">Company Dashboard</h1>
        <p className="text-muted-foreground mt-1">Manage your job postings and candidates</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Active Jobs" value={companyJobs.length} icon={Briefcase} />
        <StatsCard title="Total Applicants" value={totalApplicants} icon={Users} />
        <StatsCard title="Interviews" value={5} icon={FileText} />
        <StatsCard title="Avg Match Score" value="84%" icon={TrendingUp} />
      </div>

      <Card>
        <CardHeader><CardTitle className="font-heading">Your Job Postings</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {companyJobs.map(job => (
              <div key={job.id} className="flex items-center justify-between p-4 rounded-lg border">
                <div>
                  <p className="font-heading font-medium">{job.title}</p>
                  <p className="text-sm text-muted-foreground">{job.location} · {job.type} · {job.postedAt}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm">{job.applicants} applicants</span>
                  <Badge variant={job.status === "active" ? "default" : "secondary"}>{job.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CompanyDashboard;
