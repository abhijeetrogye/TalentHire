import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Loader2, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import api from "@/api/axios";

const statusColors: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  reviewing: "bg-info/10 text-info",
  interviewing: "bg-warning/10 text-warning",
  accepted: "bg-success/10 text-success",
  rejected: "bg-destructive/10 text-destructive",
};

const Applications = () => {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const { toast } = useToast();

  useEffect(() => {
    const fetchApps = async () => {
      try {
        const res = await api.get('/applications');
        setApplications(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchApps();
  }, []);

  const handleWithdraw = async (id: string) => {
    if (!window.confirm("Are you sure you want to withdraw this application? This cannot be undone.")) return;
    try {
      await api.delete(`/applications/${id}`);
      setApplications(prev => prev.filter(a => a._id !== id));
      toast({ title: "Application withdrawn" });
    } catch {
      toast({ title: "Failed to withdraw", variant: "destructive" });
    }
  };

  const filtered = applications.filter(app => {
    const matchesSearch = !search || 
      app.job?.title?.toLowerCase().includes(search.toLowerCase()) ||
      app.job?.company?.name?.toLowerCase().includes(search.toLowerCase());
    const matchesTab = activeTab === "all" || app.status?.toLowerCase() === activeTab;
    return matchesSearch && matchesTab;
  });

  const counts = {
    all: applications.length,
    pending: applications.filter(a => a.status?.toLowerCase() === "pending").length,
    reviewing: applications.filter(a => a.status?.toLowerCase() === "reviewing").length,
    interviewing: applications.filter(a => a.status?.toLowerCase() === "interviewing").length,
    accepted: applications.filter(a => a.status?.toLowerCase() === "accepted").length,
    rejected: applications.filter(a => a.status?.toLowerCase() === "rejected").length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">My Applications</h1>
          <p className="text-muted-foreground mt-1">{applications.length} total applications</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search by job or company..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="flex-wrap h-auto gap-1">
          <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
          <TabsTrigger value="pending">Pending ({counts.pending})</TabsTrigger>
          <TabsTrigger value="reviewing">Reviewing ({counts.reviewing})</TabsTrigger>
          <TabsTrigger value="interviewing">Interviewing ({counts.interviewing})</TabsTrigger>
          <TabsTrigger value="accepted">Accepted ({counts.accepted})</TabsTrigger>
          <TabsTrigger value="rejected">Rejected ({counts.rejected})</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card>
        <CardHeader><CardTitle className="font-heading">Application Tracker</CardTitle></CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p className="font-medium">No applications found</p>
              <p className="text-sm mt-1">{search ? "Try a different search term" : "Start browsing jobs to apply!"}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map(app => {
                const stages = ["pending", "reviewing", "interviewing", "accepted"];
                const currentIdx = stages.indexOf(app.status?.toLowerCase());
                const isRejected = app.status?.toLowerCase() === "rejected";
                return (
                <div key={app._id} className="p-4 rounded-lg border hover:bg-muted/30 transition-colors space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <p className="font-heading font-semibold">{app.job?.title || 'Unknown Job'}</p>
                      <p className="text-sm text-muted-foreground">{app.job?.company?.name || 'Unknown Company'} · Applied {new Date(app.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <p className="text-sm font-bold text-primary">{app.aiMatchScore || app.matchScore || 0}%</p>
                        <p className="text-[10px] text-muted-foreground">AI Match</p>
                      </div>
                      <Badge className={statusColors[app.status?.toLowerCase()] || statusColors.pending} variant="secondary">{app.status}</Badge>
                      {app.status?.toLowerCase() === "pending" && (
                        <Button size="sm" variant="ghost" className="text-destructive hover:bg-destructive/10 h-8 px-2" onClick={() => handleWithdraw(app._id)}>
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                  {/* Status Timeline */}
                  <div className="flex items-center gap-1">
                    {stages.map((stage, i) => {
                      const isActive = !isRejected && i <= currentIdx;
                      return (
                        <div key={stage} className="flex items-center flex-1">
                          <div className={`h-2 flex-1 rounded-full transition-colors ${isActive ? 'bg-primary' : isRejected && i === 0 ? 'bg-destructive' : 'bg-muted'}`} />
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-between text-[10px] text-muted-foreground px-1">
                    <span>Applied</span><span>Reviewing</span><span>Interview</span><span>Accepted</span>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Applications;
