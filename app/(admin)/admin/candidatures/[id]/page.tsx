import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth";
import { planningNotionRepository } from "@/data/repositories/planning.notion.repository";
import prisma from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
  User,
  Mail,
  Calendar,
  Euro,
  FileText,
  Building2,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { ApplicationActions } from "@/components/admin/ApplicationActions";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function CandidatureDetailPage({ params }: Props) {
  await requireStaff();
  const { id } = await params;

  const application = await prisma.application.findUnique({
    where: { id },
    include: {
      trainer: {
        include: {
          user: { select: { email: true } },
        },
      },
    },
  });

  if (!application) {
    notFound();
  }

  // Enrichir avec les données Notion
  const mission = await planningNotionRepository.findById(application.missionId);

  if (!mission) {
    notFound();
  }

  const getStatusBadge = (status: string) => {
    const config = {
      PENDING: { label: "En attente", variant: "outline" as const },
      ACCEPTED: { label: "Acceptée", variant: "default" as const },
      REJECTED: { label: "Rejetée", variant: "destructive" as const },
    };

    const statusConfig = config[status as keyof typeof config] || {
      label: status,
      variant: "outline" as const,
    };

    return <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>;
  };

  return (
    <div className="container max-w-5xl mx-auto py-8">
      <div className="flex items-center gap-4 mb-6">
        <Button asChild variant="ghost" size="icon">
          <Link href="/admin/applications">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">Détail de la candidature</h1>
          <p className="text-muted-foreground">
            Examinez les détails et prenez une décision
          </p>
        </div>
        {getStatusBadge(application.status)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne principale */}
        <div className="lg:col-span-2 space-y-6">
          {/* Informations formateur */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Formateur
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Nom complet</p>
                <p className="font-medium">
                  {application.trainer.firstName} {application.trainer.lastName}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-1">Email</p>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <a
                    href={`mailto:${application.trainer.email}`}
                    className="text-primary hover:underline"
                  >
                    {application.trainer.email}
                  </a>
                </div>
              </div>

              {application.trainer.headline && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Titre professionnel
                  </p>
                  <p>{application.trainer.headline}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Message de motivation */}
          {application.coverNote && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Message de motivation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {application.coverNote}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Informations mission */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Mission concernée
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Titre</p>
                <p className="font-medium">{mission.nom}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-1">Client</p>
                <p>{mission.ecoleNom || "École"}</p>
              </div>

              {mission.date && (
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p>
                      {format(mission.date, "d MMM yyyy", { locale: fr })}
                    </p>
                  </div>
                </div>
              )}

              {mission.adresse && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Adresse</p>
                  <p>{mission.adresse}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Taux */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Rémunération</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(mission.tjmFormateur || mission.tauxHoraire) && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Taux proposé (mission)
                  </p>
                  <div className="flex items-baseline gap-2">
                    <Euro className="h-4 w-4 text-muted-foreground" />
                    <span className="text-lg font-bold">
                      {mission.tjmFormateur || mission.tauxHoraire}€
                    </span>
                    <span className="text-sm text-muted-foreground">
                      / {mission.tjmFormateur ? "jour" : "heure"}
                    </span>
                  </div>
                </div>
              )}

              {application.expectedRate && (
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Taux souhaité (formateur)
                  </p>
                  <div className="flex items-baseline gap-2">
                    <Euro className="h-4 w-4 text-muted-foreground" />
                    <span className="text-lg font-bold text-primary">
                      {application.expectedRate}€
                    </span>
                    <span className="text-sm text-muted-foreground">
                      / jour
                    </span>
                  </div>

                  {(mission.tjmFormateur || mission.tauxHoraire) &&
                    application.expectedRate !== (mission.tjmFormateur || mission.tauxHoraire) && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Écart :{" "}
                        {application.expectedRate > (mission.tjmFormateur || mission.tauxHoraire || 0)
                          ? "+"
                          : ""}
                        {application.expectedRate - (mission.tjmFormateur || mission.tauxHoraire || 0)}€
                      </p>
                    )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Informations candidature */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Informations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm">
                <p className="text-muted-foreground mb-1">Date de postulation</p>
                <p>
                  {format(application.createdAt, "d MMMM yyyy à HH:mm", {
                    locale: fr,
                  })}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          {application.status === "PENDING" && (
            <ApplicationActions
              applicationId={application.id}
              trainerId={application.trainer.id}
              trainerName={`${application.trainer.firstName} ${application.trainer.lastName}`}
              trainerEmail={application.trainer.user.email}
              missionTitle={mission.nom}
            />
          )}
        </div>
      </div>
    </div>
  );
}
