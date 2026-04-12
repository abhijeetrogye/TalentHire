import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Briefcase, Brain, Users, TrendingUp, Upload, Search, CheckCircle } from "lucide-react";
import { platformStats } from "@/data/mockData";

const features = [
  { icon: Brain, title: "AI Resume Analysis", desc: "Our AI parses your resume, extracts skills, and calculates a match percentage for each job." },
  { icon: TrendingUp, title: "Placement Prediction", desc: "Get an employability score based on your skills, CGPA, and project experience." },
  { icon: Search, title: "Smart Job Matching", desc: "Discover jobs that align with your profile, ranked by AI-powered relevance." },
  { icon: Users, title: "Company Dashboard", desc: "Companies view applicants sorted by AI match scores to find the best candidates fast." },
];

const steps = [
  { icon: Upload, title: "Upload Resume", desc: "Upload your PDF resume and let our AI do the rest." },
  { icon: Brain, title: "AI Analysis", desc: "Get instant skill extraction and placement score." },
  { icon: CheckCircle, title: "Get Matched", desc: "Apply to jobs with your match score front and center." },
];

const Landing = () => (
  <div className="min-h-screen">
    {/* Hero */}
    <section className="relative overflow-hidden py-24 md:py-32">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-info/5" />
      <div className="container relative text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm text-primary font-medium mb-6">
          <Brain className="h-4 w-4" /> AI-Powered Hiring Platform
        </div>
        <h1 className="font-heading text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
          Find Your Perfect <span className="text-gradient">Career Match</span>
        </h1>
        <p className="mt-6 text-lg text-muted-foreground font-body max-w-xl mx-auto">
          TalentHire connects students and job seekers with companies using AI to analyze resumes and predict placement success.
        </p>
        <div className="flex gap-4 justify-center mt-8">
          <Link to="/register"><Button size="lg" className="font-heading font-semibold">Get Started Free</Button></Link>
          <Link to="/login"><Button size="lg" variant="outline" className="font-heading font-semibold">Sign In</Button></Link>
        </div>
        <div className="flex gap-8 justify-center mt-12 text-sm text-muted-foreground">
          <div><span className="text-2xl font-bold text-foreground font-heading">{platformStats.totalStudents.toLocaleString()}</span><br />Students</div>
          <div><span className="text-2xl font-bold text-foreground font-heading">{platformStats.totalCompanies.toLocaleString()}</span><br />Companies</div>
          <div><span className="text-2xl font-bold text-foreground font-heading">{platformStats.totalPlacements.toLocaleString()}</span><br />Placements</div>
        </div>
      </div>
    </section>

    {/* Features */}
    <section className="py-20 bg-muted/30">
      <div className="container">
        <h2 className="font-heading text-3xl font-bold text-center mb-4">Powered by Intelligence</h2>
        <p className="text-center text-muted-foreground mb-12 max-w-lg mx-auto">Our AI engine evaluates candidates and jobs to create the best possible matches.</p>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <Card key={f.title} className="hover:shadow-lg transition-shadow border-0 bg-card">
              <CardContent className="p-6">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <f.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-heading font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>

    {/* How it works */}
    <section className="py-20">
      <div className="container text-center">
        <h2 className="font-heading text-3xl font-bold mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8 max-w-3xl mx-auto">
          {steps.map((s, i) => (
            <div key={s.title} className="flex flex-col items-center">
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mb-4 relative">
                <s.icon className="h-6 w-6 text-primary" />
                <span className="absolute -top-1 -right-1 h-6 w-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">{i + 1}</span>
              </div>
              <h3 className="font-heading font-semibold mb-2">{s.title}</h3>
              <p className="text-sm text-muted-foreground">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Footer */}
    <footer className="border-t py-8">
      <div className="container flex items-center justify-between text-sm text-muted-foreground">
        <div className="flex items-center gap-2 font-heading font-bold text-foreground">
          <Briefcase className="h-5 w-5 text-primary" /> TalentHire
        </div>
        <p>&copy; 2026 TalentHire. All rights reserved.</p>
      </div>
    </footer>
  </div>
);

export default Landing;
