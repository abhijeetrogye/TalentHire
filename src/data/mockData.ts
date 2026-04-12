export interface Job {
  id: string;
  title: string;
  company: string;
  companyLogo?: string;
  location: string;
  type: "Full-time" | "Part-time" | "Internship" | "Contract";
  salary: string;
  description: string;
  requirements: string[];
  postedAt: string;
  applicants: number;
  status: "active" | "closed";
}

export interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  appliedAt: string;
  status: "pending" | "reviewing" | "interviewing" | "accepted" | "rejected";
  matchScore: number;
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  university: string;
  degree: string;
  cgpa: number;
  skills: string[];
  resumeUrl?: string;
  placementScore: number;
  experience: string;
}

export interface CompanyProfile {
  id: string;
  name: string;
  industry: string;
  location: string;
  employees: string;
  description: string;
  website: string;
}

export const mockJobs: Job[] = [
  {
    id: "j1", title: "Frontend Developer", company: "TechCorp", location: "San Francisco, CA",
    type: "Full-time", salary: "$90k - $120k", description: "Build modern web applications using React and TypeScript.",
    requirements: ["React", "TypeScript", "Tailwind CSS", "Git"], postedAt: "2 days ago", applicants: 24, status: "active",
  },
  {
    id: "j2", title: "Data Analyst Intern", company: "DataFlow Inc", location: "Remote",
    type: "Internship", salary: "$25/hr", description: "Analyze datasets and create actionable insights for business teams.",
    requirements: ["Python", "SQL", "Pandas", "Data Visualization"], postedAt: "1 week ago", applicants: 58, status: "active",
  },
  {
    id: "j3", title: "Backend Engineer", company: "CloudNine", location: "New York, NY",
    type: "Full-time", salary: "$110k - $150k", description: "Design and build scalable backend services and APIs.",
    requirements: ["Node.js", "PostgreSQL", "Docker", "AWS"], postedAt: "3 days ago", applicants: 31, status: "active",
  },
  {
    id: "j4", title: "UX Designer", company: "DesignHub", location: "Austin, TX",
    type: "Contract", salary: "$70/hr", description: "Create user-centered design solutions for enterprise applications.",
    requirements: ["Figma", "User Research", "Prototyping", "Design Systems"], postedAt: "5 days ago", applicants: 12, status: "active",
  },
  {
    id: "j5", title: "ML Engineer", company: "AI Labs", location: "Seattle, WA",
    type: "Full-time", salary: "$130k - $170k", description: "Develop and deploy machine learning models at scale.",
    requirements: ["Python", "TensorFlow", "PyTorch", "MLOps"], postedAt: "1 day ago", applicants: 41, status: "active",
  },
  {
    id: "j6", title: "DevOps Engineer", company: "InfraMax", location: "Remote",
    type: "Full-time", salary: "$100k - $140k", description: "Manage CI/CD pipelines and cloud infrastructure.",
    requirements: ["Kubernetes", "Terraform", "AWS", "Linux"], postedAt: "4 days ago", applicants: 19, status: "active",
  },
];

export const mockApplications: Application[] = [
  { id: "a1", jobId: "j1", jobTitle: "Frontend Developer", company: "TechCorp", appliedAt: "Jan 15, 2026", status: "interviewing", matchScore: 92 },
  { id: "a2", jobId: "j2", jobTitle: "Data Analyst Intern", company: "DataFlow Inc", appliedAt: "Jan 12, 2026", status: "reviewing", matchScore: 78 },
  { id: "a3", jobId: "j5", jobTitle: "ML Engineer", company: "AI Labs", appliedAt: "Jan 10, 2026", status: "pending", matchScore: 65 },
  { id: "a4", jobId: "j3", jobTitle: "Backend Engineer", company: "CloudNine", appliedAt: "Dec 28, 2025", status: "accepted", matchScore: 88 },
];

export const mockStudentProfile: StudentProfile = {
  id: "s1", name: "Alex Rivera", email: "alex@university.edu", university: "MIT",
  degree: "B.S. Computer Science", cgpa: 3.8, skills: ["React", "TypeScript", "Python", "Node.js", "SQL", "Git"],
  placementScore: 87, experience: "2 internships, 3 projects",
};

export const mockCompanyProfile: CompanyProfile = {
  id: "c1", name: "TechCorp", industry: "Software Development", location: "San Francisco, CA",
  employees: "500-1000", description: "Leading tech company building next-gen software solutions.",
  website: "https://techcorp.example.com",
};

export const mockApplicants = [
  { id: "ap1", name: "Sarah Chen", university: "Stanford", cgpa: 3.9, matchScore: 95, skills: ["React", "TypeScript", "Node.js"], status: "reviewing" as const },
  { id: "ap2", name: "James Wilson", university: "UC Berkeley", cgpa: 3.7, matchScore: 88, skills: ["React", "JavaScript", "CSS"], status: "interviewing" as const },
  { id: "ap3", name: "Priya Patel", university: "Georgia Tech", cgpa: 3.6, matchScore: 82, skills: ["Vue.js", "TypeScript", "Python"], status: "pending" as const },
  { id: "ap4", name: "Marcus Johnson", university: "MIT", cgpa: 3.8, matchScore: 76, skills: ["React", "Go", "Docker"], status: "pending" as const },
];

export const platformStats = {
  totalStudents: 12450,
  totalCompanies: 890,
  totalJobs: 3240,
  totalPlacements: 8920,
  avgMatchScore: 82,
};
