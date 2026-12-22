"use client";

import * as React from "react";
import Link from "next/link";
import { AdminPageHeader, AdminToast } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface LiveNotification {
  id: string;
  type: string;
  title: string;
  resource_ref: string;
  read_at: string | null;
  created_at: string;
}

export default function AdminNotificationsPage() {
  const [items, setItems] = React.useState<LiveNotification[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [toast, setToast] = React.useState<string | null>(null);

  React.useEffect(() => {
    let mounted = true;
    fetch("/api/v1/admin/notifications")
      .then((r) => r.json())
      .then((json: { data?: LiveNotification[] }) => {
        if (mounted && Array.isArray(json.data)) {
          setItems(json.data);
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  async function markRead(id: string) {
    const res = await fetch(`/api/v1/admin/notifications/${id}/read`, {
      method: "POST",
    });
    if (res.ok) {
      setItems((prev) =>
        prev.map((x) =>
          x.id === id ? { ...x, read_at: new Date().toISOString() } : x
        )
      );
      setToast("Notification marked as read.");
    }
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Notifications"
        description="Permission-scoped unread events from Supabase."
      />
      <AdminToast message={toast} onDismiss={() => setToast(null)} />

      <div className="divide-y divide-border-subtle rounded-[12px] border border-border-subtle bg-white shadow-card">
        {loading ? (
          <div className="p-6 text-sm text-muted">Loading notifications...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted">
            No notifications yet. New customer enquiries will appear here.
          </div>
        ) : (
          items.map((n) => {
            const isRead = Boolean(n.read_at);
            return (
              <div
                key={n.id}
                className={cn(
                  "flex flex-wrap items-center justify-between gap-3 p-4",
                  !isRead && "bg-mint/25"
                )}
              >
                <div>
                  <div className="text-sm font-bold text-ink">{n.title}</div>
                  <div className="text-xs text-muted">
                    {n.type} • {new Date(n.created_at).toLocaleString()}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={n.resource_ref}
                    className="text-xs font-bold text-forest hover:underline"
                  >
                    Open →
                  </Link>
                  {!isRead && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => markRead(n.id)}
                    >
                      Mark read
                    </Button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
