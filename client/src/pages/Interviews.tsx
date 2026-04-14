import { useState, useEffect } from "react";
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
import { useAuth } from "@/context/AuthContext";
import api from "@/api/axios";

interface Interview {
  _id?: string;
  application: any;
  type?: "video" | "in-person" | "phone";
  meetingLink?: string;
  status?: "scheduled" | "completed" | "cancelled";
  scheduledDate: Date;
}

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
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [date, setDate] = useState<Date>();
  const [applicationId, setApplicationId] = useState("");
  const [time, setTime] = useState("");
  const [interviewType, setInterviewType] = useState<"video" | "in-person" | "phone">("video");
  const [meetingLink, setMeetingLink] = useState("");
  const { toast } = useToast();
  const { user } = useAuth();
  const { addNotification } = useNotifications();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [intRes, appRes] = await Promise.all([
          api.get('/interviews'),
          api.get('/applications')
        ]);
        setInterviews(intRes.data);
        setApplications(appRes.data);
      } catch (err) {
        toast({ title: "Failed to load data", variant: "destructive" });
      }
    };
    fetchData();
  }, []);

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !applicationId) return;

    // Combine date and time
    const scheduledDate = new Date(date);
    if (time) {
       const [timeParts, modifier] = time.split(' ');
       let [hours, minutes] = timeParts.split(':');
       if (modifier === 'PM' && hours !== '12') hours = String(parseInt(hours, 10) + 12);
       if (modifier === 'AM' && hours === '12') hours = '00';
       scheduledDate.setHours(parseInt(hours, 10));
       scheduledDate.setMinutes(parseInt(minutes, 10));
    }

    try {
      const res = await api.post('/interviews', {
        applicationId,
        scheduledDate,
        meetingLink
      });

      setInterviews(prev => [res.data, ...prev]);
      toast({ title: "Interview scheduled!" });

      setShowForm(false);
      setApplicationId("");
      setTime("");
      setMeetingLink("");
      setDate(undefined);
    } catch (err) {
      toast({ title: "Error scheduling", variant: "destructive" });
    }
  };

  const upcoming = interviews.filter(i => new Date(i.scheduledDate) >= new Date());
  const past = interviews.filter(i => new Date(i.scheduledDate) < new Date());

  return (
    <div className="container py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold">Interviews</h1>
          <p className="text-muted-foreground mt-1">
            {user?.role === 'company' ? "Schedule and manage candidate interviews" : "View your upcoming and past IT interviews"}
          </p>
        </div>
        {user?.role === 'company' && (
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="h-4 w-4 mr-2" /> Schedule Interview
          </Button>
        )}
      </div>

      {user?.role === 'company' && showForm && (
        <Card>
          <CardHeader><CardTitle className="font-heading">Schedule New Interview</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSchedule} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label>Candidate Application</Label>
                  <Select value={applicationId} onValueChange={setApplicationId}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select an applicant..." />
                    </SelectTrigger>
                    <SelectContent>
                      {applications.map((app) => (
                         <SelectItem key={app._id} value={app._id}>
                           {app.student?.name} - {app.job?.title}
                         </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
              {upcoming.map((interview: any) => (
                <div key={interview._id} className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors gap-3">
                  <div className="flex items-start gap-4">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-heading font-semibold">{interview.application?.student?.name || 'Unknown'}</p>
                      <p className="text-sm text-muted-foreground">{interview.application?.job?.title || 'Unknown'}</p>
                      <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1"><CalendarIcon className="h-3.5 w-3.5" />{format(new Date(interview.scheduledDate), "PPP")}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{format(new Date(interview.scheduledDate), "p")}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={typeColors[interview.type || 'video']} variant="secondary">{interview.type || 'video'}</Badge>
                    <Badge className={statusColors[interview.status || 'scheduled']} variant="secondary">{interview.status || 'scheduled'}</Badge>
                    {interview.meetingLink && (
                      <Button size="sm" variant="outline" onClick={() => {
                        let url = interview.meetingLink;
                        if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
                          url = 'https://' + url;
                        }
                        window.open(url, '_blank', 'noopener,noreferrer');
                      }}>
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
              {past.map((interview: any) => (
                <div key={interview._id} className="flex items-center justify-between p-3 rounded-lg border text-sm opacity-70">
                  <div>
                    <p className="font-medium font-heading">{interview.application?.student?.name || 'Unknown'}</p>
                    <p className="text-muted-foreground">{interview.application?.job?.title || 'Unknown'} · {format(new Date(interview.scheduledDate), "PPP")}</p>
                  </div>
                  <Badge className={statusColors[interview.status || 'completed']} variant="secondary">{interview.status || 'completed'}</Badge>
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
