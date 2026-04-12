import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { mockApplicants } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";

const statusColors: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  reviewing: "bg-info/10 text-info",
  interviewing: "bg-warning/10 text-warning",
};

const Applicants = () => {
  const { toast } = useToast();

  return (
    <div className="container py-8 space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-bold">Applicants</h1>
        <p className="text-muted-foreground mt-1">Candidates for Frontend Developer · Sorted by AI match score</p>
      </div>

      <div className="grid gap-4">
        {mockApplicants.map(a => (
          <Card key={a.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <h3 className="font-heading font-semibold text-lg">{a.name}</h3>
                  <Badge className={statusColors[a.status]} variant="secondary">{a.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{a.university} · CGPA: {a.cgpa}</p>
                <div className="flex gap-1.5">
                  {a.skills.map(s => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary font-heading">{a.matchScore}%</p>
                  <p className="text-xs text-muted-foreground">AI Match</p>
                </div>
                <div className="flex flex-col gap-2">
                  <Button size="sm" onClick={() => toast({ title: `Scheduled interview with ${a.name}` })}>Interview</Button>
                  <Button size="sm" variant="outline" onClick={() => toast({ title: `Viewing ${a.name}'s profile` })}>View Profile</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Applicants;
