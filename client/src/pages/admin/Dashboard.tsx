import { useState, useEffect } from "react";
import StatsCard from "@/components/StatsCard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Building2, Briefcase, TrendingUp, Brain, Loader2, Trash2, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import api from "@/api/axios";

interface AdminStats {
  totalStudents: number;
  totalCompanies: number;
  totalJobs: number;
  totalPlacements: number;
  avgMatchScore: number;
  recentJobs: Array<{
    id: string;
    title: string;
    company: string;
    location: string;
    applicants: number;
  }>;
}

const AdminDashboard = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [statsRes, usersRes] = await Promise.all([
           api.get("/admin/stats"),
           api.get("/admin/users")
        ]);
        setStats(statsRes.data);
        setUsersList(usersRes.data);
      } catch (err) {
        console.error("Failed to fetch admin data", err);
        toast({ title: "Failed to load dashboard sync", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDeleteUser = async (id: string, name: string) => {
    if (!window.confirm(`WARNING: Are you absolutely sure you want to PERMANENTLY DELETE user ${name}? This will cascade wipe all their applications and active jobs!`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsersList(prev => prev.filter(u => u._id !== id));
      toast({ title: "User eradicated successfully" });
    } catch {
      toast({ title: "Failed to delete user", variant: "destructive" });
    }
  };

  const handleDeleteJob = async (id: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this job listing?")) return;
    try {
      await api.delete(`/admin/jobs/${id}`);
      setStats(prev => prev ? { ...prev, recentJobs: prev.recentJobs.filter(j => j.id !== id), totalJobs: prev.totalJobs - 1 } : null);
      toast({ title: "Job listing terminated" });
    } catch {
      toast({ title: "Failed to moderate job", variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!stats) return <div className="p-8 text-center">Failed to load statistics</div>;

  return (
    <div className="container py-8 space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold">Platform Administration</h1>
        <p className="text-muted-foreground mt-1">Global statistics and universal entity moderation</p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Network Overview</TabsTrigger>
          <TabsTrigger value="users">User Management</TabsTrigger>
        </TabsList>

        {/* OVERVIEW TAB */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatsCard title="Total Students" value={stats.totalStudents.toLocaleString()} icon={Users} trend="+12% this month" />
            <StatsCard title="Companies" value={stats.totalCompanies.toLocaleString()} icon={Building2} trend="+5% this month" />
            <StatsCard title="Active Jobs" value={stats.totalJobs.toLocaleString()} icon={Briefcase} />
            <StatsCard title="Placements" value={stats.totalPlacements.toLocaleString()} icon={TrendingUp} />
            <StatsCard title="Avg Match Score" value={`${stats.avgMatchScore}%`} icon={Brain} />
          </div>

          <Card>
            <CardHeader><CardTitle className="font-heading">Recent Job Listings Moderation</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats.recentJobs.map(job => (
                  <div key={job.id} className="flex items-center justify-between p-3 rounded-lg border text-sm hover:bg-muted/30 transition-colors">
                    <div>
                      <p className="font-medium font-heading text-base">{job.title}</p>
                      <p className="text-muted-foreground">{job.company} · {job.location}</p>
                    </div>
                    <div className="flex items-center gap-6 text-muted-foreground">
                      <span>{job.applicants} applicants</span>
                      <Button variant="destructive" size="icon" onClick={() => handleDeleteJob(job.id)} title="Delete Job">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {stats.recentJobs.length === 0 && (
                   <p className="text-muted-foreground text-center py-4">No recent jobs available.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* USERS TAB */}
        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">Registered User Accounts</CardTitle>
              <CardDescription>View all network participants and perform cascading unrecoverable purges if necessary.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Registration Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {usersList.map((user) => (
                      <TableRow key={user._id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">{user.name || 'Unnamed Actor'}</span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="h-3 w-3" /> {user.email}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={user.role === 'company' ? 'default' : 'secondary'} className="capitalize">{user.role}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" className="text-destructive hover:bg-destructive/10" size="sm" onClick={() => handleDeleteUser(user._id, user.name || user.email)}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Purge
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {usersList.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">No users found.</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
};

export default AdminDashboard;
