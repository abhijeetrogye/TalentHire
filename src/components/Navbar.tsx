import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Briefcase, LogOut, Menu, X, User, LayoutDashboard } from "lucide-react";
import { useState } from "react";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const roleLinks = () => {
    if (!user) return null;
    switch (user.role) {
      case "student":
        return (
          <>
            <Link to="/student/dashboard" className="text-muted-foreground hover:text-foreground transition-colors">Dashboard</Link>
            <Link to="/student/jobs" className="text-muted-foreground hover:text-foreground transition-colors">Browse Jobs</Link>
            <Link to="/student/applications" className="text-muted-foreground hover:text-foreground transition-colors">Applications</Link>
            <Link to="/student/profile" className="text-muted-foreground hover:text-foreground transition-colors">Profile</Link>
          </>
        );
      case "company":
        return (
          <>
            <Link to="/company/dashboard" className="text-muted-foreground hover:text-foreground transition-colors">Dashboard</Link>
            <Link to="/company/post-job" className="text-muted-foreground hover:text-foreground transition-colors">Post Job</Link>
            <Link to="/company/applicants" className="text-muted-foreground hover:text-foreground transition-colors">Applicants</Link>
          </>
        );
      case "admin":
        return (
          <>
            <Link to="/admin/dashboard" className="text-muted-foreground hover:text-foreground transition-colors">Dashboard</Link>
          </>
        );
    }
  };

  return (
    <nav className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-lg">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-heading text-xl font-bold text-foreground">
          <Briefcase className="h-6 w-6 text-primary" />
          TalentHire
        </Link>

        <div className="hidden md:flex items-center gap-6 font-body text-sm">
          {isAuthenticated ? (
            <>
              {roleLinks()}
              <div className="flex items-center gap-3 ml-4 pl-4 border-l">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <User className="h-3.5 w-3.5" />
                  {user?.name}
                </span>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-1" /> Logout
                </Button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">Sign In</Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Get Started</Button>
              </Link>
            </>
          )}
        </div>

        <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t bg-card p-4 flex flex-col gap-3 font-body text-sm">
          {isAuthenticated ? (
            <>
              {roleLinks()}
              <Button variant="ghost" size="sm" onClick={handleLogout} className="justify-start">
                <LogOut className="h-4 w-4 mr-1" /> Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/login"><Button variant="ghost" size="sm" className="w-full">Sign In</Button></Link>
              <Link to="/register"><Button size="sm" className="w-full">Get Started</Button></Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
