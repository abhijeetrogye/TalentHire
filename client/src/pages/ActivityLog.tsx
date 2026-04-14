import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Activity, ChevronLeft, ChevronRight } from "lucide-react";
import api from "@/api/axios";

const actionIcons: Record<string, string> = {
  login: "🔑",
  register: "🆕",
  "change-password": "🔒",
  "delete-account": "🗑️",
  apply: "📨",
  bookmark: "❤️",
  default: "📋",
};

const ActivityLogPage = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchLogs = async (p: number) => {
    setLoading(true);
    try {
      const res = await api.get(`/activity?page=${p}&limit=20`);
      setLogs(res.data.logs);
      setTotalPages(res.data.totalPages);
      setPage(res.data.page);
    } catch {
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLogs(1); }, []);

  return (
    <div className="container py-8 space-y-6 max-w-3xl">
      <div>
        <h1 className="font-heading text-3xl font-bold flex items-center gap-2">
          <Activity className="h-7 w-7 text-primary" /> Activity Log
        </h1>
        <p className="text-muted-foreground mt-1">Track all actions on your account</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-heading text-base">Recent Activity</CardTitle>
          <CardDescription>Showing page {page} of {totalPages}</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : logs.length === 0 ? (
            <p className="text-center py-12 text-muted-foreground">No activity recorded yet</p>
          ) : (
            <div className="space-y-1">
              {logs.map((log, i) => (
                <div key={log._id || i} className="flex items-center gap-4 py-3 border-b last:border-0">
                  <span className="text-xl">{actionIcons[log.action] || actionIcons.default}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">
                      {log.action.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())}
                    </p>
                    {log.details && <p className="text-xs text-muted-foreground truncate">{log.details}</p>}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-muted-foreground">
                      {new Date(log.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(log.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  {log.user?.role && (
                    <Badge variant="outline" className="text-[10px] shrink-0">
                      {log.user.role}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4 border-t mt-4">
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => fetchLogs(page - 1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
              <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => fetchLogs(page + 1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ActivityLogPage;
