"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { User, Mail, Calendar, CheckCircle, XCircle, AlertCircle } from "lucide-react";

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
    rate: number;
    currency: string;
  };
  trainer: {
    id: string;
    firstName: string;
    lastName: string;
    user: {
      email: string;
    };
  };
};

type Props = {
  application: Application;
};

export function ApplicationReviewCard({ application }: Props) {
  const handleAction = async (action: "SHORTLISTED" | "ACCEPTED" | "REJECTED") => {
    // TODO: Implémenter Server Action pour update status
    console.log(`Update application ${application.id} to ${action}`);
    alert(`Action : ${action} - À implémenter via Server Action`);
  };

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
          <Badge variant="outline">
            {application.status === "PENDING" && "En attente"}
            {application.status === "SHORTLISTED" && "Présélectionnée"}
            {application.status === "ACCEPTED" && "Acceptée"}
            {application.status === "REJECTED" && "Rejetée"}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Informations formateur */}
        <div className="p-4 bg-muted rounded-lg space-y-2">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">
              {application.trainer.firstName} {application.trainer.lastName}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Mail className="h-4 w-4" />
            <span>{application.trainer.user.email}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>
              Candidature du {format(application.createdAt, "d MMMM yyyy à HH:mm", { locale: fr })}
            </span>
          </div>
        </div>

        {/* Tarif demandé */}
        {application.expectedRate && (
          <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-md">
            <span className="text-sm font-medium">Tarif demandé :</span>
            <span className="text-base font-bold">
              {application.expectedRate} {application.mission.currency}
            </span>
            <span className="text-xs text-muted-foreground">
              (Mission : {application.mission.rate} {application.mission.currency})
            </span>
          </div>
        )}

        {/* Lettre de motivation */}
        {application.coverNote && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Lettre de motivation :</p>
            <div className="p-3 bg-muted rounded-md text-sm text-muted-foreground">
              {application.coverNote}
            </div>
          </div>
        )}

        {/* Actions */}
        {application.status === "PENDING" && (
          <div className="flex gap-2 pt-2">
            <Button
              size="sm"
              variant="outline"
              className="flex-1 text-blue-600 border-blue-600 hover:bg-blue-50"
              onClick={() => handleAction("SHORTLISTED")}
            >
              <AlertCircle className="h-4 w-4 mr-2" />
              Présélectionner
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="flex-1 text-green-600 border-green-600 hover:bg-green-50"
              onClick={() => handleAction("ACCEPTED")}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Accepter
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="flex-1 text-red-600 border-red-600 hover:bg-red-50"
              onClick={() => handleAction("REJECTED")}
            >
              <XCircle className="h-4 w-4 mr-2" />
              Rejeter
            </Button>
          </div>
        )}

        {application.status === "SHORTLISTED" && (
          <div className="flex gap-2 pt-2">
            <Button
              size="sm"
              variant="outline"
              className="flex-1 text-green-600 border-green-600 hover:bg-green-50"
              onClick={() => handleAction("ACCEPTED")}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Accepter
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="flex-1 text-red-600 border-red-600 hover:bg-red-50"
              onClick={() => handleAction("REJECTED")}
            >
              <XCircle className="h-4 w-4 mr-2" />
              Rejeter
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
