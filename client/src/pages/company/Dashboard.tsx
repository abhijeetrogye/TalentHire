import { useState, useEffect } from "react";
import StatsCard from "@/components/StatsCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Briefcase, Users, FileText, TrendingUp, MoreVertical, Archive, Trash2, CheckCircle, Loader2, ArrowRight, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Cell } from "recharts";
import api from "@/api/axios";

const FUNNEL_COLORS = ["#94a3b8", "#3b82f6", "#f59e0b", "#22c55e", "#ef4444"];

const CompanyDashboard = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [applicants, setApplicants] = useState<any[]>([]);
  const [stats, setStats] = useState({ applicants: 0, interviews: 0, avgMatch: 0 });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const handleStatusChange = async (jobId: string, newStatus: string) => {
    try {
      await api.put(`/jobs/${jobId}`, { status: newStatus });
      setJobs(jobs.map(j => j._id === jobId ? { ...j, status: newStatus } : j));
      toast({ title: `Job marked as ${newStatus}` });
    } catch {
      toast({ title: "Failed to update job status", variant: "destructive" });
    }
  };

  const handleDelete = async (jobId: string) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;
    try {
      await api.delete(`/jobs/${jobId}`);
      setJobs(jobs.filter(j => j._id !== jobId));
      toast({ title: "Job deleted permanently" });
    } catch {
      toast({ title: "Failed to delete job", variant: "destructive" });
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [companyRes, jobsRes, appsRes, interRes] = await Promise.all([
          api.get('/companies/me').catch(() => ({ data: null })),
          api.get('/jobs').catch(() => ({ data: [] })),
          api.get('/applications').catch(() => ({ data: [] })),
          api.get('/interviews').catch(() => ({ data: [] }))
        ]);

        const myCompanyId = companyRes.data?._id;
        if (myCompanyId) {
           const myJobs = jobsRes.data.filter((j: any) => j.company?._id === myCompanyId);
           setJobs(myJobs);

           const apps = appsRes.data || [];
           setApplicants(apps);
           const sumMatch = apps.reduce((acc: number, cur: any) => acc + (cur.aiMatchScore || 0), 0);
           const avgMatch = apps.length ? Math.round(sumMatch / apps.length) : 0;

           setStats({
             applicants: apps.length,
             interviews: interRes.data.length || 0,
             avgMatch
           });
        }
      } catch (err) {
        toast({ title: "Failed to load dashboard data", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Pipeline funnel data
  const pipelineCounts: Record<string, number> = { pending: 0, reviewing: 0, interviewing: 0, accepted: 0, rejected: 0 };
  applicants.forEach(a => {
    const s = (a.status || "pending").toLowerCase();
    if (pipelineCounts[s] !== undefined) pipelineCounts[s]++;
  });
  const funnelData = [
    { stage: "Applied", count: pipelineCounts.pending, color: FUNNEL_COLORS[0] },
    { stage: "Reviewing", count: pipelineCounts.reviewing, color: FUNNEL_COLORS[1] },
    { stage: "Interviewing", count: pipelineCounts.interviewing, color: FUNNEL_COLORS[2] },
    { stage: "Accepted", count: pipelineCounts.accepted, color: FUNNEL_COLORS[3] },
    { stage: "Rejected", count: pipelineCounts.rejected, color: FUNNEL_COLORS[4] },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">Company Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage your job postings and candidates</p>
        </div>
        <Link to="/company/post-job"><Button><Plus className="h-4 w-4 mr-1" /> Post New Job</Button></Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Active Jobs" value={jobs.filter(j => j.status === "Open").length} icon={Briefcase} description={`${jobs.length} total`} />
        <StatsCard title="Total Applicants" value={stats.applicants} icon={Users} />
        <StatsCard title="Interviews" value={stats.interviews} icon={FileText} />
        <StatsCard title="Avg Match Score" value={stats.avgMatch + "%"} icon={TrendingUp} />
      </div>

      {/* Pipeline Funnel */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-base">Applicant Pipeline</CardTitle>
          <CardDescription>Candidate progression through your hiring funnel</CardDescription>
        </CardHeader>
        <CardContent>
          {applicants.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={funnelData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
                <YAxis dataKey="stage" type="category" tick={{ fontSize: 12 }} width={90} />
                <Tooltip />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {funnelData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-muted-foreground text-center py-8 text-sm">No applicants yet. Post a job to start your pipeline!</p>
          )}
        </CardContent>
      </Card>

      {/* Job Postings */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-heading">Your Job Postings</CardTitle>
          <Link to="/company/applicants"><Button variant="ghost" size="sm">View Applicants <ArrowRight className="h-4 w-4 ml-1" /></Button></Link>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {jobs.length === 0 && (
              <p className="text-muted-foreground text-center py-8 text-sm">No jobs posted yet.</p>
            )}
            {jobs.map(job => (
              <div key={job._id} className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/30 transition-colors">
                <div>
                  <p className="font-heading font-medium">{job.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {job.location || job.company?.location || ''} 
                    {job.type ? ` · ${job.type}` : ''} 
                    {job.salary ? ` · ${job.salary}` : ''} 
                    {' · '}{new Date(job.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={job.status === "Open" ? "default" : "secondary"}>{job.status}</Badge>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0"><MoreVertical className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {job.status === "Open" ? (
                        <DropdownMenuItem onClick={() => handleStatusChange(job._id, "Closed")}>
                          <Archive className="h-4 w-4 mr-2" /> Close Job
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem onClick={() => handleStatusChange(job._id, "Open")}>
                          <CheckCircle className="h-4 w-4 mr-2" /> Reopen Job
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => handleDelete(job._id)}>
                        <Trash2 className="h-4 w-4 mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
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
