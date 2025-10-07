"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

type Notification = {
  id: string;
  type: string;
  payload: string;
  readAt: Date | null;
  createdAt: Date;
};

type Props = {
  notifications: Notification[];
  unreadCount: number;
};

export function NotificationBell({ notifications, unreadCount }: Props) {
  const [open, setOpen] = useState(false);

  const getNotificationMessage = (notification: Notification) => {
    try {
      const payload = JSON.parse(notification.payload);

      switch (notification.type) {
        case "NEW_APPLICATION":
          return {
            title: "Nouvelle candidature",
            description: "Un formateur a postulé à une mission",
            link: `/admin/candidatures/${payload.applicationId}`,
          };
        case "APPLICATION_ACCEPTED":
          return {
            title: "Candidature acceptée",
            description: "Une candidature a été acceptée",
            link: `/missions/${payload.missionId}`,
          };
        case "APPLICATION_REJECTED":
          return {
            title: "Candidature rejetée",
            description: "Une candidature a été rejetée",
            link: `/missions/${payload.missionId}`,
          };
        default:
          return {
            title: notification.type,
            description: "Notification",
            link: "#",
          };
      }
    } catch {
      return {
        title: "Notification",
        description: notification.type,
        link: "#",
      };
    }
  };

  const markAsRead = async (notificationId: string) => {
    // TODO: Implémenter l'action serveur
    console.log("Mark as read:", notificationId);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold">Notifications</h3>
          {unreadCount > 0 && (
            <Badge variant="secondary">{unreadCount} non lue(s)</Badge>
          )}
        </div>

        <div className="max-h-[400px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              Aucune notification
            </div>
          ) : (
            notifications.map((notification) => {
              const message = getNotificationMessage(notification);

              return (
                <a
                  key={notification.id}
                  href={message.link}
                  onClick={() => {
                    if (!notification.readAt) {
                      markAsRead(notification.id);
                    }
                    setOpen(false);
                  }}
                  className={`block p-4 border-b hover:bg-accent transition-colors ${
                    !notification.readAt ? "bg-primary/5" : ""
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm">{message.title}</p>
                        {!notification.readAt && (
                          <div className="h-2 w-2 bg-primary rounded-full" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {message.description}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {formatDistanceToNow(notification.createdAt, {
                          addSuffix: true,
                          locale: fr,
                        })}
                      </p>
                    </div>
                  </div>
                </a>
              );
            })
          )}
        </div>

        {notifications.length > 0 && (
          <div className="p-2 border-t">
            <Button variant="ghost" className="w-full" size="sm">
              Tout marquer comme lu
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
