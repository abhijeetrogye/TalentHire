import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

const PostJob = () => {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [salary, setSalary] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({ title: "Job posted successfully!" });
    setTitle(""); setLocation(""); setSalary(""); setDescription(""); setRequirements("");
  };

  return (
    <div className="container py-8 max-w-2xl">
      <h1 className="font-heading text-3xl font-bold mb-6">Post a New Job</h1>
      <Card>
        <CardHeader><CardTitle className="font-heading">Job Details</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div><Label>Job Title</Label><Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Frontend Developer" required /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Location</Label><Input value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. San Francisco, CA" required /></div>
              <div><Label>Salary Range</Label><Input value={salary} onChange={e => setSalary(e.target.value)} placeholder="e.g. $90k - $120k" required /></div>
            </div>
            <div><Label>Description</Label><Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the role..." rows={4} required /></div>
            <div><Label>Requirements (comma-separated)</Label><Input value={requirements} onChange={e => setRequirements(e.target.value)} placeholder="React, TypeScript, Node.js" required /></div>
            <Button type="submit" className="w-full font-heading font-semibold">Publish Job</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default PostJob;
