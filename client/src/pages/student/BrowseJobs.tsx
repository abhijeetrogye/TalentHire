import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Search, MapPin, Clock, Briefcase, DollarSign, Loader2, SlidersHorizontal, X, Heart, ChevronLeft, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import api from "@/api/axios";

const BrowseJobs = () => {
  const [search, setSearch] = useState("");
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [typeFilter, setTypeFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 8;
  const { toast } = useToast();

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const [jobsRes, bmRes] = await Promise.all([
          api.get('/jobs'),
          api.get('/bookmarks').catch(() => ({ data: [] }))
        ]);
        setJobs(jobsRes.data);
        setBookmarkedIds(new Set(bmRes.data.map((b: any) => b.job?._id || b.job)));
      } catch (err) {
        toast({ title: "Error fetching jobs", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const handleApply = async (jobId: string) => {
    try {
      await api.post('/applications', { jobId });
      toast({ title: "Applied successfully!" });
    } catch (err: any) {
      toast({ title: "Failed to apply", description: err.response?.data?.message || 'Server error', variant: "destructive" });
    }
  };

  const toggleBookmark = async (jobId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const res = await api.post('/bookmarks/toggle', { jobId });
      setBookmarkedIds(prev => {
        const next = new Set(prev);
        res.data.bookmarked ? next.add(jobId) : next.delete(jobId);
        return next;
      });
      toast({ title: res.data.bookmarked ? "Job saved!" : "Bookmark removed" });
    } catch {
      toast({ title: "Failed to bookmark", variant: "destructive" });
    }
  };

  // Unique locations and types for filters
  const uniqueLocations = Array.from(new Set(
    jobs.map(j => j.location || j.company?.location).filter(Boolean)
  ));
  const uniqueTypes = Array.from(new Set(jobs.map(j => j.type).filter(Boolean)));

  const filtered = jobs.filter(j => {
    const matchesSearch = !search ||
      j.title?.toLowerCase().includes(search.toLowerCase()) ||
      j.company?.name?.toLowerCase().includes(search.toLowerCase()) ||
      j.requirements?.some((r: string) => r.toLowerCase().includes(search.toLowerCase()));
    const matchesType = typeFilter === "all" || j.type === typeFilter;
    const jobLoc = j.location || j.company?.location || "";
    const matchesLocation = locationFilter === "all" || jobLoc === locationFilter;
    const isOpen = j.status === "Open";
    return matchesSearch && matchesType && matchesLocation && isOpen;
  });

  const activeFilterCount = [typeFilter !== "all", locationFilter !== "all"].filter(Boolean).length;

  const clearFilters = () => { setTypeFilter("all"); setLocationFilter("all"); setSearch(""); };

  // AI Recommendations - match student skills to job requirements
  const [studentSkills, setStudentSkills] = useState<string[]>([]);
  useEffect(() => {
    api.get('/students/me').then(res => setStudentSkills(res.data?.skills || [])).catch(() => {});
  }, []);

  const getMatchScore = (job: any) => {
    if (!studentSkills.length || !job.requirements?.length) return 0;
    const studentLower = studentSkills.map(s => s.toLowerCase());
    const matched = job.requirements.filter((r: string) => studentLower.some(s => r.toLowerCase().includes(s) || s.includes(r.toLowerCase())));
    return Math.round((matched.length / job.requirements.length) * 100);
  };

  const recommended = jobs
    .filter(j => j.status === "Open")
    .map(j => ({ ...j, matchPct: getMatchScore(j) }))
    .filter(j => j.matchPct > 0)
    .sort((a, b) => b.matchPct - a.matchPct)
    .slice(0, 3);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-8 space-y-6">
      {/* AI Recommendations */}
      {recommended.length > 0 && !search && typeFilter === "all" && locationFilter === "all" && (
        <div className="space-y-3">
          <h2 className="font-heading text-lg font-semibold flex items-center gap-2">
            <span className="h-5 w-5 rounded bg-primary/10 flex items-center justify-center text-primary text-xs">✦</span>
            Recommended for You
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            {recommended.map(job => (
              <Card key={`rec-${job._id}`} className="border-primary/20 bg-primary/[0.02] hover:shadow-md transition-all cursor-pointer" onClick={() => setSelectedJob(job)}>
                <CardContent className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-xs">{job.type || 'Full-time'}</Badge>
                    <span className="text-xs font-bold text-primary">{job.matchPct}% match</span>
                  </div>
                  <h3 className="font-heading font-semibold text-sm">{job.title}</h3>
                  <p className="text-xs text-muted-foreground">{job.company?.name} · {job.location || job.company?.location || 'Remote'}</p>
                  <div className="w-full bg-muted rounded-full h-1.5">
                    <div className="bg-primary h-1.5 rounded-full" style={{ width: `${job.matchPct}%` }} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold">Browse Jobs</h1>
          <p className="text-muted-foreground mt-1">{filtered.length} of {jobs.filter(j => j.status === "Open").length} opportunities</p>
        </div>
      </div>

      {/* Search + Filter Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input className="pl-9" placeholder="Search by title, company, or skill..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Button variant={showFilters ? "secondary" : "outline"} onClick={() => setShowFilters(!showFilters)} className="shrink-0">
              <SlidersHorizontal className="h-4 w-4 mr-1" /> Filters
              {activeFilterCount > 0 && <Badge className="ml-1.5 h-5 min-w-5 px-1 text-[10px]" variant="default">{activeFilterCount}</Badge>}
            </Button>
          </div>

          {showFilters && (
            <div className="flex flex-col sm:flex-row gap-3 mt-3 pt-3 border-t">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-full sm:w-44">
                  <SelectValue placeholder="Job Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {uniqueTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={locationFilter} onValueChange={setLocationFilter}>
                <SelectTrigger className="w-full sm:w-52">
                  <SelectValue placeholder="Location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  {uniqueLocations.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                </SelectContent>
              </Select>
              {activeFilterCount > 0 && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground">
                  <X className="h-4 w-4 mr-1" /> Clear Filters
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Job Listings */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Briefcase className="h-10 w-10 mx-auto mb-3 text-muted-foreground opacity-30" />
            <p className="font-medium text-muted-foreground">No jobs match your criteria</p>
            <p className="text-sm text-muted-foreground mt-1">Try adjusting your search or filters</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE).map(job => (
            <Card key={job._id} className="hover:shadow-md hover:border-primary/30 transition-all cursor-pointer" onClick={() => setSelectedJob(job)}>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="font-heading text-lg font-semibold">{job.title}</h3>
                      {job.type && <Badge variant="outline">{job.type}</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">{job.company?.name || 'Unknown'}</p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location || job.company?.location || 'Remote'}</span>
                      {job.salary && <span className="flex items-center gap-1"><DollarSign className="h-3.5 w-3.5" />{job.salary}</span>}
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{new Date(job.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {job.requirements?.slice(0, 6).map((r: string) => <Badge key={r} variant="secondary" className="text-xs">{r}</Badge>)}
                      {job.requirements?.length > 6 && <Badge variant="outline" className="text-xs">+{job.requirements.length - 6}</Badge>}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <div className="flex items-center gap-2">
                      {job.salary ? (
                        <p className="font-heading font-semibold text-primary">{job.salary}</p>
                      ) : (
                        <p className="font-heading font-semibold text-muted-foreground text-sm">Competitive</p>
                      )}
                      <button onClick={(e) => toggleBookmark(job._id, e)} className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-muted transition-colors">
                        <Heart className={`h-4 w-4 transition-colors ${bookmarkedIds.has(job._id) ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`} />
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); setSelectedJob(job); }}>Details</Button>
                      <Button size="sm" onClick={(e) => { e.stopPropagation(); handleApply(job._id); }}>Apply</Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {(() => {
        const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
        if (totalPages <= 1) return null;
        return (
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button size="sm" variant="outline" disabled={currentPage <= 1} onClick={() => setCurrentPage(p => p - 1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground">Page {currentPage} of {totalPages}</span>
            <Button size="sm" variant="outline" disabled={currentPage >= totalPages} onClick={() => setCurrentPage(p => p + 1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        );
      })()}

      {/* Detail Dialog */}
      <Dialog open={!!selectedJob} onOpenChange={(open) => !open && setSelectedJob(null)}>
        <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
          {selectedJob && (
            <>
              <DialogHeader>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <DialogTitle className="font-heading text-2xl">{selectedJob.title}</DialogTitle>
                    <DialogDescription className="mt-1 flex items-center gap-2">
                      <Briefcase className="h-4 w-4" /> {selectedJob.company?.name || 'Unknown'}
                    </DialogDescription>
                  </div>
                  {selectedJob.type && <Badge variant="secondary">{selectedJob.type}</Badge>}
                </div>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground border-y py-3">
                  <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{selectedJob.location || selectedJob.company?.location || 'Remote'}</span>
                  {selectedJob.salary && <span className="flex items-center gap-1"><DollarSign className="h-4 w-4" />{selectedJob.salary}</span>}
                  <span className="flex items-center gap-1"><Clock className="h-4 w-4" />Posted {new Date(selectedJob.createdAt).toLocaleDateString()}</span>
                </div>

                <div>
                  <h4 className="font-heading font-semibold mb-2">Job Description</h4>
                  <p className="text-sm text-foreground/80 whitespace-pre-wrap">{selectedJob.description}</p>
                </div>

                <div>
                  <h4 className="font-heading font-semibold mb-2">Requirements</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.requirements?.map((r: string) => <Badge key={r} variant="outline">{r}</Badge>)}
                  </div>
                </div>
              </div>

              <DialogFooter className="sm:justify-end">
                <Button variant="outline" onClick={() => setSelectedJob(null)}>Close</Button>
                <Button onClick={() => { handleApply(selectedJob._id); setSelectedJob(null); }}>Apply Now</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BrowseJobs;
