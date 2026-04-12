import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { mockApplications } from "@/data/mockData";

const statusColors: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  reviewing: "bg-info/10 text-info",
  interviewing: "bg-warning/10 text-warning",
  accepted: "bg-success/10 text-success",
  rejected: "bg-destructive/10 text-destructive",
};

const Applications = () => (
  <div className="container py-8 space-y-6">
    <h1 className="font-heading text-3xl font-bold">My Applications</h1>

    <Card>
      <CardHeader><CardTitle className="font-heading">Application Tracker</CardTitle></CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockApplications.map(app => (
            <div key={app.id} className="flex items-center justify-between p-4 rounded-lg border">
              <div>
                <p className="font-heading font-medium">{app.jobTitle}</p>
                <p className="text-sm text-muted-foreground">{app.company} · Applied {app.appliedAt}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-medium">{app.matchScore}%</p>
                  <p className="text-xs text-muted-foreground">AI Match</p>
                </div>
                <Badge className={statusColors[app.status]} variant="secondary">{app.status}</Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  </div>
);

export default Applications;
