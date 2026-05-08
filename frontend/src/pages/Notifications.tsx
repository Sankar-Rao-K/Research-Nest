import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";
import { api } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

export default function Notifications() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<any[]>([]);

  const load = () =>
    api.get("/notifications").then(r => setNotifications(r.data)).catch(() => {});

  useEffect(() => { load(); }, []);

  const markRead = async (id: number) => {
    try {
      await api.put(`/notifications/${id}/read`);
      load();
    } catch { /* silent */ }
  };

  const markAllRead = async () => {
    try {
      await api.put("/notifications/read-all");
      load();
      toast({ title: "All notifications marked as read" });
    } catch { /* silent */ }
  };

  const handleClick = (n: any) => {
    markRead(n.id);
    if (n.linkUrl) navigate(n.linkUrl);
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Click a notification to navigate to that item."
        actions={
          unreadCount > 0
            ? <Button variant="outline" size="sm" onClick={markAllRead}>
                <CheckCheck className="mr-1.5 h-4 w-4" />Mark All Read
              </Button>
            : undefined
        }
      />

      {notifications.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-muted-foreground">
            <Bell className="h-10 w-10 mb-3 opacity-30" />
            <p>No notifications yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <div
              key={n.id}
              onClick={() => handleClick(n)}
              className={`flex cursor-pointer items-start gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50 ${!n.isRead ? "border-primary/30 bg-primary/5" : "border-border"}`}
            >
              <Bell className={`mt-0.5 h-4 w-4 shrink-0 ${!n.isRead ? "text-primary" : "text-muted-foreground"}`} />
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${!n.isRead ? "font-semibold" : ""}`}>{n.message}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {n.createdAt ? new Date(n.createdAt).toLocaleString() : ""}
                </p>
              </div>
              {!n.isRead && (
                <span className="mt-1 h-2 w-2 rounded-full bg-primary shrink-0" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}