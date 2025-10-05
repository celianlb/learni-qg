import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Calendar, MapPin, Euro, CheckCircle, Clock, XCircle, AlertCircle } from "lucide-react";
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
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <CardTitle className="text-lg">{application.mission.title}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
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
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>
              {format(application.mission.startDate, "d MMM", { locale: fr })} -{" "}
              {format(application.mission.endDate, "d MMM yyyy", { locale: fr })}
            </span>
          </div>

          {application.mission.address && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span className="truncate">{application.mission.address}</span>
            </div>
          )}

          <div className="flex items-center gap-2 text-muted-foreground">
            <Euro className="h-4 w-4" />
            <span>
              {application.mission.rate} {application.mission.currency} /{" "}
              {application.mission.rateType === "DAILY" ? "jour" : "heure"}
            </span>
          </div>

          <div className="text-muted-foreground">
            <span className="text-xs">
              Candidature du {format(application.createdAt, "d MMMM yyyy", { locale: fr })}
            </span>
          </div>
        </div>

        {application.mission.skills && application.mission.skills.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {application.mission.skills.slice(0, 4).map((s) => (
              <Badge key={s.skill.id} variant="outline" className="text-xs">
                {s.skill.name}
              </Badge>
            ))}
            {application.mission.skills.length > 4 && (
              <Badge variant="outline" className="text-xs">
                +{application.mission.skills.length - 4}
              </Badge>
            )}
          </div>
        )}

        {application.coverNote && (
          <div className="p-3 bg-muted rounded-md text-sm">
            <p className="font-medium mb-1">Lettre de motivation :</p>
            <p className="text-muted-foreground line-clamp-2">{application.coverNote}</p>
          </div>
        )}

        {application.expectedRate && (
          <div className="text-sm">
            <span className="font-medium">Tarif demandé :</span>{" "}
            <span className="text-muted-foreground">
              {application.expectedRate} {application.mission.currency}
            </span>
          </div>
        )}

        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm" className="flex-1">
            <Link href={`/missions/${application.mission.id}`}>Voir la mission</Link>
          </Button>

          {application.status === "PENDING" && (
            <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
              Retirer
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
