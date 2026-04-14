import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { Search, ArrowUpDown, Loader2, Users, CheckSquare } from "lucide-react";
import api from "@/api/axios";

const statusColors: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  reviewing: "bg-info/10 text-info",
  interviewing: "bg-warning/10 text-warning",
  accepted: "bg-success/10 text-success",
  rejected: "bg-destructive/10 text-destructive",
};

const Applicants = () => {
  const [applicants, setApplicants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [jobFilter, setJobFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date-desc");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const { toast } = useToast();
  const navigate = useNavigate();

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map(a => a._id)));
    }
  };

  const bulkUpdateStatus = async (status: string) => {
    try {
      await Promise.all(
        Array.from(selectedIds).map(id => api.put(`/applications/${id}/status`, { status }))
      );
      setApplicants(prev => prev.map(a => selectedIds.has(a._id) ? { ...a, status } : a));
      setSelectedIds(new Set());
      toast({ title: `${selectedIds.size} applicants updated to ${status}` });
    } catch {
      toast({ title: "Bulk update failed", variant: "destructive" });
    }
  };

  useEffect(() => {
    const fetchApps = async () => {
      try {
        const res = await api.get('/applications');
        setApplicants(res.data);
      } catch (err) {
        toast({ title: "Failed to fetch applicants", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    fetchApps();
  }, []);

  // Unique jobs for filter
  const uniqueJobs = Array.from(new Map(
    applicants.filter(a => a.job).map(a => [a.job._id || a.job.title, { id: a.job._id, title: a.job.title }])
  ).values());

  // Filter + Search + Sort
  const filtered = applicants
    .filter(a => {
      const matchesSearch = !search ||
        a.student?.name?.toLowerCase().includes(search.toLowerCase()) ||
        a.student?.email?.toLowerCase().includes(search.toLowerCase());
      const matchesJob = jobFilter === "all" || a.job?._id === jobFilter;
      return matchesSearch && matchesJob;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "match-desc": return (b.aiMatchScore || 0) - (a.aiMatchScore || 0);
        case "match-asc": return (a.aiMatchScore || 0) - (b.aiMatchScore || 0);
        case "date-asc": return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        default: return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold">Applicants</h1>
          <p className="text-muted-foreground mt-1">{applicants.length} candidates across your active jobs</p>
        </div>
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-2 p-2 rounded-lg bg-primary/5 border border-primary/20">
            <CheckSquare className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{selectedIds.size} selected</span>
            <Select onValueChange={(val) => bulkUpdateStatus(val)}>
              <SelectTrigger className="h-8 w-36">
                <SelectValue placeholder="Bulk action" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="reviewing">→ Reviewing</SelectItem>
                <SelectItem value="interviewing">→ Interviewing</SelectItem>
                <SelectItem value="accepted">→ Accepted</SelectItem>
                <SelectItem value="rejected">→ Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Button size="sm" variant="ghost" onClick={() => setSelectedIds(new Set())}>Clear</Button>
          </div>
        )}
      </div>

      {/* Filters Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search by candidate name or email..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select value={jobFilter} onValueChange={setJobFilter}>
              <SelectTrigger className="w-full sm:w-52">
                <SelectValue placeholder="Filter by job" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Jobs</SelectItem>
                {uniqueJobs.map(job => (
                  <SelectItem key={job.id} value={job.id}>{job.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full sm:w-48">
                <ArrowUpDown className="h-4 w-4 mr-1" />
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date-desc">Newest First</SelectItem>
                <SelectItem value="date-asc">Oldest First</SelectItem>
                <SelectItem value="match-desc">Highest Match</SelectItem>
                <SelectItem value="match-asc">Lowest Match</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button size="sm" variant="outline" onClick={toggleSelectAll} className="shrink-0">
            <CheckSquare className="h-4 w-4 mr-1" /> {selectedIds.size === filtered.length && filtered.length > 0 ? 'Deselect All' : 'Select All'}
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="h-10 w-10 mx-auto mb-3 text-muted-foreground opacity-30" />
            <p className="font-medium text-muted-foreground">No applicants found</p>
            <p className="text-sm text-muted-foreground mt-1">{search ? "Try adjusting your search" : "Post a job to start receiving applications"}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filtered.map((a: any) => (
            <Card key={a._id} className={`hover:shadow-md transition-shadow ${selectedIds.has(a._id) ? 'ring-2 ring-primary/30' : ''}`}>
              <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <input type="checkbox" checked={selectedIds.has(a._id)} onChange={() => toggleSelect(a._id)} className="mt-1.5 h-4 w-4 rounded border-gray-300 accent-primary cursor-pointer" />
                  <div className="space-y-2 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="font-heading font-semibold text-lg">{a.student?.name || 'Unknown Student'}</h3>
                    <Badge className={statusColors[a.status?.toLowerCase()] || statusColors.pending} variant="secondary">{a.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{a.job?.title || 'Unknown Job'} · Applied on {new Date(a.createdAt).toLocaleDateString()}</p>
                  {a.student?.skills?.length > 0 && (
                    <div className="flex gap-1.5 flex-wrap">
                      {a.student.skills.slice(0, 8).map((s: string) => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}
                      {a.student.skills.length > 8 && <Badge variant="outline" className="text-xs">+{a.student.skills.length - 8}</Badge>}
                    </div>
                  )}
                </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary font-heading">
                      {a.aiMatchScore ? `${a.aiMatchScore}%` : "N/A"}
                    </p>
                    <p className="text-xs text-muted-foreground whitespace-nowrap">AI Match</p>
                  </div>
                  <div className="flex flex-col gap-2 min-w-[140px]">
                    <Select 
                      value={a.status} 
                      onValueChange={async (val) => {
                        try {
                          await api.put(`/applications/${a._id}/status`, { status: val });
                          setApplicants(prev => prev.map(app => app._id === a._id ? { ...app, status: val } : app));
                          toast({ title: "Status updated" });
                        } catch (err) {
                          toast({ title: "Failed to update status", variant: "destructive" });
                        }
                      }}
                    >
                      <SelectTrigger className="h-8">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="reviewing">Reviewing</SelectItem>
                        <SelectItem value="interviewing">Interviewing</SelectItem>
                        <SelectItem value="accepted">Accepted</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1" onClick={() => navigate('/company/interviews')}>Interview</Button>
                      <Button size="sm" variant="outline" className="flex-1" onClick={() => {
                        if (a.student?.resumeUrl) {
                          window.open(`http://localhost:5000/${a.student.resumeUrl}`, "_blank");
                        } else {
                          toast({ title: `No resume available`, variant: "destructive" });
                        }
                      }}>Resume</Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Applicants;
