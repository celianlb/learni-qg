import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  Clock,
  Euro,
  MapPin,
  XCircle,
} from "lucide-react";
import Link from "next/link";

type Application = {
  id: string;
  missionId: string;
  coverNote: string | null;
  expectedRate: number | null;
  status: string;
  createdAt: Date;
  mission: {
    id: string;
    title: string;
    client: string;
    locationType: string;
    address: string | null;
    rate: number;
    rateType: string;
    currency: string;
    startDate: Date;
    endDate: Date;
    skills: Array<{
      skill: {
        id: string;
        name: string;
      };
    }>;
  };
};

type Props = {
  application: Application;
};

function getStatusInfo(status: string) {
  switch (status) {
    case "ACCEPTED":
      return {
        label: "Acceptée",
        color: "bg-green-100 text-green-800",
        icon: <CheckCircle className="h-4 w-4" />,
      };
    case "SHORTLISTED":
      return {
        label: "Présélectionnée",
        color: "bg-blue-100 text-blue-800",
        icon: <AlertCircle className="h-4 w-4" />,
      };
    case "REJECTED":
      return {
        label: "Refusée",
        color: "bg-red-100 text-red-800",
        icon: <XCircle className="h-4 w-4" />,
      };
    case "WITHDRAWN":
      return {
        label: "Retirée",
        color: "bg-gray-100 text-gray-800",
        icon: <XCircle className="h-4 w-4" />,
      };
    case "PENDING":
    default:
      return {
        label: "En attente",
        color: "bg-yellow-100 text-yellow-800",
        icon: <Clock className="h-4 w-4" />,
      };
  }
}

export function ApplicationCard({ application }: Props) {
  const statusInfo = getStatusInfo(application.status);

  return (
    <Card className="w-fit">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-base truncate">
              {application.mission.title}
            </h3>
            <p className="text-sm text-muted-foreground truncate">
              {application.mission.client}
            </p>
          </div>
          <Badge className={statusInfo.color}>
            <span className="flex items-center gap-1">
              {statusInfo.icon}
              {statusInfo.label}
            </span>
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mb-3">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            <span>
              {format(application.mission.startDate, "d MMM yyyy", {
                locale: fr,
              })}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <Euro className="h-3.5 w-3.5" />
            <span>
              {application.mission.rate} EUR /{" "}
              {application.mission.rateType === "DAILY" ? "jour" : "heure"}
            </span>
          </div>

          {application.mission.address && (
            <div className="flex items-center gap-1.5 col-span-2">
              <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="truncate">{application.mission.address}</span>
            </div>
          )}
        </div>

        {application.expectedRate && (
          <div className="text-xs mb-3">
            <span className="font-medium">Tarif demandé :</span>{" "}
            <span className="text-muted-foreground">
              {application.expectedRate} EUR
            </span>
          </div>
        )}

        {application.coverNote && (
          <div className="p-2 bg-muted rounded text-xs mb-3">
            <p className="font-medium mb-0.5">Lettre de motivation :</p>
            <p className="text-muted-foreground line-clamp-2">
              {application.coverNote}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t">
          <span className="text-xs text-muted-foreground">
            {format(application.createdAt, "d MMM yyyy", { locale: fr })}
          </span>
          <Button asChild variant="outline" size="sm">
            <Link href={`/missions/${application.mission.id}`}>Voir</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
