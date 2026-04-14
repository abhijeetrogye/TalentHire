import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Briefcase, MapPin, DollarSign, Eye, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import api from "@/api/axios";

const PostJob = () => {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [salary, setSalary] = useState("");
  const [type, setType] = useState("Full-time");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const reqArray = requirements.split(',').map(r => r.trim()).filter(r => r);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post('/jobs', {
        title,
        description,
        requirements: reqArray,
        location,
        salary,
        type,
        status: 'Open'
      });
      toast({ title: "Job posted successfully!" });
      setTitle(""); setLocation(""); setSalary(""); setDescription(""); setRequirements(""); setType("Full-time");
    } catch (err: any) {
      toast({ title: "Error posting job", description: err.response?.data?.message || 'Server error', variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container py-8 max-w-2xl">
      <h1 className="font-heading text-3xl font-bold mb-6">Post a New Job</h1>
      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" /> Job Details
          </CardTitle>
          <CardDescription>Fill in all fields to create a professional job listing</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label>Job Title *</Label>
              <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Senior Frontend Developer" required />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Location *</Label>
                <Input value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Bangalore, India" required />
              </div>
              <div>
                <Label className="flex items-center gap-1"><DollarSign className="h-3.5 w-3.5" /> Salary Range</Label>
                <Input value={salary} onChange={e => setSalary(e.target.value)} placeholder="e.g. ₹8L - ₹15L" />
              </div>
              <div>
                <Label>Job Type *</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Full-time">Full-time</SelectItem>
                    <SelectItem value="Part-time">Part-time</SelectItem>
                    <SelectItem value="Contract">Contract</SelectItem>
                    <SelectItem value="Internship">Internship</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Description *</Label>
              <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the role, responsibilities, and what makes this opportunity exciting..." rows={5} required />
            </div>

            <div>
              <Label>Requirements (comma-separated) *</Label>
              <Input value={requirements} onChange={e => setRequirements(e.target.value)} placeholder="React, TypeScript, Node.js, MongoDB" required />
              {reqArray.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {reqArray.map((r, i) => <Badge key={i} variant="secondary" className="text-xs">{r}</Badge>)}
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowPreview(true)} disabled={!title}>
                <Eye className="h-4 w-4 mr-2" /> Preview
              </Button>
              <Button type="submit" disabled={isSubmitting} className="flex-1 font-heading font-semibold">
                {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Publish Job
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">Job Listing Preview</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-heading text-lg font-bold">{title || "Job Title"}</h3>
                <p className="text-sm text-muted-foreground mt-0.5">Your Company</p>
              </div>
              <Badge variant="secondary">{type}</Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground border-y py-3">
              <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{location || "Location"}</span>
              {salary && <span className="flex items-center gap-1"><DollarSign className="h-4 w-4" />{salary}</span>}
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-1">Description</h4>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{description || "No description yet"}</p>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-2">Requirements</h4>
              <div className="flex flex-wrap gap-1.5">
                {reqArray.length > 0 ? reqArray.map((r, i) => <Badge key={i} variant="outline">{r}</Badge>) : <span className="text-sm text-muted-foreground">None added</span>}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPreview(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PostJob;
