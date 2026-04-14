import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Briefcase, Brain, Users, TrendingUp, Upload, Search, CheckCircle, ArrowRight, Star, Zap } from "lucide-react";
import api from "@/api/axios";

const features = [
  { icon: Brain, title: "AI Resume Analysis", desc: "Our AI parses your resume, extracts 180+ skills, detects experience, and calculates a match percentage for each job." },
  { icon: TrendingUp, title: "Placement Prediction", desc: "Get a multi-dimensional employability score based on skills, CGPA, experience, and project portfolio." },
  { icon: Search, title: "Smart Job Matching", desc: "Find roles aligned with your profile — filtered by type, location, and salary with AI-ranked relevance." },
  { icon: Users, title: "Company Dashboard", desc: "Companies view applicants with pipeline funnels, sorted by match scores, with one-click interview scheduling." },
];

const steps = [
  { icon: Upload, title: "Upload Resume", desc: "Upload your PDF and our AI engine extracts skills, education, and experience instantly." },
  { icon: Brain, title: "AI Analysis", desc: "Get categorized skills, personalized feedback, and a transparent score breakdown." },
  { icon: CheckCircle, title: "Get Matched", desc: "Apply to jobs with your AI match score front and center. Track everything in real-time." },
];

const testimonials = [
  { name: "Priya Sharma", role: "Software Engineer @ Google", quote: "TalentHire's AI accurately identified my strengths and matched me with my dream role. The process was seamless!" },
  { name: "Rahul Verma", role: "HR Lead @ TCS", quote: "We reduced our time-to-hire by 60% using the AI pipeline funnel. The match scores are remarkably accurate." },
  { name: "Anita Patel", role: "Final Year, IIT Delhi", quote: "The resume feedback feature helped me improve my profile before placement season. Got 3 interview calls!" },
];

const Landing = () => {
  const [stats, setStats] = useState({ totalStudents: 0, totalCompanies: 0, totalJobs: 0, totalPlacements: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/public/stats');
        setStats(res.data);
      } catch {
        // Use fallback zeros
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden py-24 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-info/5" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-info/5 rounded-full blur-3xl" />
        <div className="container relative text-center max-w-6xl mx-auto px-4 md:px-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm text-primary font-medium mb-6">
            <Zap className="h-4 w-4" /> AI-Powered Hiring Platform
          </div>
          <h1 className="font-heading text-4xl md:text-7xl font-extrabold tracking-tight leading-tight">
            Find Your Perfect <span className="text-gradient">Career Match</span>
          </h1>
          <p className="mt-6 text-lg md:text-xl text-muted-foreground font-body max-w-3xl mx-auto">
            TalentHire connects students and job seekers with companies using AI to analyze resumes, predict placement success, and deliver personalized career guidance.
          </p>
          <div className="flex gap-4 justify-center mt-8">
            <Link to="/register"><Button size="lg" className="font-heading font-semibold">Get Started Free <ArrowRight className="h-4 w-4 ml-1" /></Button></Link>
            <Link to="/login"><Button size="lg" variant="outline" className="font-heading font-semibold">Sign In</Button></Link>
          </div>
          <div className="flex gap-8 justify-center mt-12 text-sm text-muted-foreground flex-wrap">
            <div><span className="text-2xl font-bold text-foreground font-heading">{stats.totalStudents.toLocaleString()}</span><br />Students</div>
            <div><span className="text-2xl font-bold text-foreground font-heading">{stats.totalCompanies.toLocaleString()}</span><br />Companies</div>
            <div><span className="text-2xl font-bold text-foreground font-heading">{stats.totalJobs.toLocaleString()}</span><br />Active Jobs</div>
            <div><span className="text-2xl font-bold text-foreground font-heading">{stats.totalPlacements.toLocaleString()}</span><br />Placements</div>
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
              <Card key={f.title} className="hover:shadow-lg transition-all duration-300 border-0 bg-card group hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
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

      {/* Testimonials */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <h2 className="font-heading text-3xl font-bold text-center mb-4">What People Are Saying</h2>
          <p className="text-center text-muted-foreground mb-12 max-w-md mx-auto">Trusted by students and companies across the country.</p>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {testimonials.map((t) => (
              <Card key={t.name} className="border-0 bg-card">
                <CardContent className="p-6 space-y-4">
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map(i => <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />)}
                  </div>
                  <p className="text-sm text-muted-foreground italic">"{t.quote}"</p>
                  <div>
                    <p className="font-heading font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container">
          <div className="bg-gradient-to-r from-primary to-indigo-600 rounded-2xl p-12 text-center text-white">
            <h2 className="font-heading text-3xl font-bold mb-4">Ready to Find Your Perfect Match?</h2>
            <p className="text-white/80 mb-8 max-w-lg mx-auto">Join thousands of students and companies already using TalentHire to build their future.</p>
            <div className="flex gap-4 justify-center">
              <Link to="/register"><Button size="lg" variant="secondary" className="font-heading font-semibold">Create Free Account</Button></Link>
              <Link to="/login"><Button size="lg" variant="outline" className="font-heading font-semibold border-white/30 text-white hover:bg-white/10">Sign In</Button></Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 font-heading font-bold text-foreground">
            <img src="/logo.png" alt="TalentHire Logo" className="h-6 w-auto" /> TalentHire
          </div>
          <p>&copy; 2026 TalentHire. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
