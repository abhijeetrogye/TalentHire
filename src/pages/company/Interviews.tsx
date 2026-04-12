import { useState } from "react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { CalendarIcon, Clock, Video, Plus, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useNotifications } from "@/context/NotificationContext";

interface Interview {
  id: string;
  candidateName: string;
  jobTitle: string;
  date: Date;
  time: string;
  type: "video" | "in-person" | "phone";
  meetingLink?: string;
  status: "scheduled" | "completed" | "cancelled";
}

const mockInterviews: Interview[] = [
  { id: "i1", candidateName: "Sarah Chen", jobTitle: "Frontend Developer", date: new Date(2026, 3, 14), time: "10:00 AM", type: "video", meetingLink: "https://meet.example.com/abc", status: "scheduled" },
  { id: "i2", candidateName: "James Wilson", jobTitle: "Frontend Developer", date: new Date(2026, 3, 15), time: "2:00 PM", type: "video", meetingLink: "https://meet.example.com/def", status: "scheduled" },
  { id: "i3", candidateName: "Priya Patel", jobTitle: "Backend Engineer", date: new Date(2026, 3, 10), time: "11:00 AM", type: "phone", status: "completed" },
];

const typeColors: Record<string, string> = {
  video: "bg-info/10 text-info",
  "in-person": "bg-success/10 text-success",
  phone: "bg-warning/10 text-warning",
};

const statusColors: Record<string, string> = {
  scheduled: "bg-primary/10 text-primary",
  completed: "bg-success/10 text-success",
  cancelled: "bg-destructive/10 text-destructive",
};

const Interviews = () => {
  const [interviews, setInterviews] = useState<Interview[]>(mockInterviews);
  const [showForm, setShowForm] = useState(false);
  const [date, setDate] = useState<Date>();
  const [candidateName, setCandidateName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [time, setTime] = useState("");
  const [interviewType, setInterviewType] = useState<"video" | "in-person" | "phone">("video");
  const [meetingLink, setMeetingLink] = useState("");
  const { toast } = useToast();
  const { addNotification } = useNotifications();

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return;

    const newInterview: Interview = {
      id: `i-${Date.now()}`,
      candidateName,
      jobTitle,
      date,
      time,
      type: interviewType,
      meetingLink: meetingLink || undefined,
      status: "scheduled",
    };

    setInterviews(prev => [newInterview, ...prev]);
    addNotification({
      title: "Interview Scheduled",
      message: `Interview with ${candidateName} for ${jobTitle} scheduled on ${format(date, "PPP")} at ${time}.`,
      type: "interview",
      link: "/company/interviews",
    });
    toast({ title: "Interview scheduled!", description: `${candidateName} — ${format(date, "PPP")} at ${time}` });

    setShowForm(false);
    setCandidateName("");
    setJobTitle("");
    setTime("");
    setMeetingLink("");
    setDate(undefined);
  };

  const upcoming = interviews.filter(i => i.status === "scheduled").sort((a, b) => a.date.getTime() - b.date.getTime());
  const past = interviews.filter(i => i.status !== "scheduled");

  return (
    <div className="container py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold">Interviews</h1>
          <p className="text-muted-foreground mt-1">Schedule and manage candidate interviews</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" /> Schedule Interview
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader><CardTitle className="font-heading">Schedule New Interview</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSchedule} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Candidate Name</Label>
                  <Input value={candidateName} onChange={e => setCandidateName(e.target.value)} placeholder="e.g. Sarah Chen" required />
                </div>
                <div>
                  <Label>Job Position</Label>
                  <Input value={jobTitle} onChange={e => setJobTitle(e.target.value)} placeholder="e.g. Frontend Developer" required />
                </div>
                <div>
                  <Label>Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date ? format(date, "PPP") : "Pick a date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        disabled={(d) => d < new Date()}
                        initialFocus
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div>
                  <Label>Time</Label>
                  <Input value={time} onChange={e => setTime(e.target.value)} placeholder="e.g. 10:00 AM" required />
                </div>
                <div>
                  <Label>Interview Type</Label>
                  <Select value={interviewType} onValueChange={(v) => setInterviewType(v as any)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="video">Video Call</SelectItem>
                      <SelectItem value="in-person">In Person</SelectItem>
                      <SelectItem value="phone">Phone</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Meeting Link (optional)</Label>
                  <Input value={meetingLink} onChange={e => setMeetingLink(e.target.value)} placeholder="https://meet.example.com/..." />
                </div>
              </div>
              <div className="flex gap-3">
                <Button type="submit" disabled={!date}>Schedule Interview</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle className="font-heading">Upcoming Interviews ({upcoming.length})</CardTitle></CardHeader>
        <CardContent>
          {upcoming.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">No upcoming interviews scheduled.</p>
          ) : (
            <div className="space-y-4">
              {upcoming.map(interview => (
                <div key={interview.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors gap-3">
                  <div className="flex items-start gap-4">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-heading font-semibold">{interview.candidateName}</p>
                      <p className="text-sm text-muted-foreground">{interview.jobTitle}</p>
                      <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1"><CalendarIcon className="h-3.5 w-3.5" />{format(interview.date, "PPP")}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{interview.time}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={typeColors[interview.type]} variant="secondary">{interview.type}</Badge>
                    <Badge className={statusColors[interview.status]} variant="secondary">{interview.status}</Badge>
                    {interview.meetingLink && (
                      <Button size="sm" variant="outline" onClick={() => toast({ title: "Opening meeting link..." })}>
                        <Video className="h-4 w-4 mr-1" /> Join
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {past.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="font-heading">Past Interviews</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {past.map(interview => (
                <div key={interview.id} className="flex items-center justify-between p-3 rounded-lg border text-sm opacity-70">
                  <div>
                    <p className="font-medium font-heading">{interview.candidateName}</p>
                    <p className="text-muted-foreground">{interview.jobTitle} · {format(interview.date, "PPP")}</p>
                  </div>
                  <Badge className={statusColors[interview.status]} variant="secondary">{interview.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Interviews;
