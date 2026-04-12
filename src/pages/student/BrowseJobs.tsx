import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { mockJobs } from "@/data/mockData";
import { Search, MapPin, Clock, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const BrowseJobs = () => {
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  const filtered = mockJobs.filter(j =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.company.toLowerCase().includes(search.toLowerCase()) ||
    j.requirements.some(r => r.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="container py-8 space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold">Browse Jobs</h1>
        <p className="text-muted-foreground mt-1">{mockJobs.length} opportunities available</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input className="pl-10" placeholder="Search by title, company, or skill..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="grid gap-4">
        {filtered.map(job => (
          <Card key={job.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <h3 className="font-heading text-lg font-semibold">{job.title}</h3>
                    <Badge variant="outline">{job.type}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{job.company}</p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{job.postedAt}</span>
                    <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{job.applicants} applicants</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {job.requirements.map(r => <Badge key={r} variant="secondary" className="text-xs">{r}</Badge>)}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <p className="font-heading font-semibold text-primary">{job.salary}</p>
                  <Button size="sm" onClick={() => toast({ title: `Applied to ${job.title}!` })}>Apply Now</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default BrowseJobs;
