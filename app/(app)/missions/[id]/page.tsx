import { notFound } from "next/navigation";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import type { Metadata } from "next";
import {
  Calendar,
  MapPin,
  Euro,
  Briefcase,
  Clock,
  User,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { missionRepository } from "@/data/repositories/mission.repository";
import { requireTrainerProfile } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApplyToMissionButton } from "@/components/mission/ApplyToMissionButton";
import { trainerDocumentRepository, documentTypeRepository } from "@/data/repositories/document.repository";
import { isTrainerCompliant } from "@/domain/documents/use-cases";
import { canApplyToMission } from "@/domain/mission/use-cases";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const mission = await missionRepository.findById(id);

  if (!mission) {
    return {
      title: "Mission non trouvée",
    };
  }

  return {
    title: `${mission.title} - ${mission.client}`,
    description: mission.description.slice(0, 160),
  };
}

export default async function MissionDetailPage({ params }: Props) {
  const { id } = await params;
  const { trainer } = await requireTrainerProfile();

  // Récupérer la mission
  const mission = await missionRepository.findById(id);

  if (!mission) {
    notFound();
  }

  // Vérifier si le formateur a déjà postulé
  const existingApplication = await missionRepository.findApplicationByMissionAndTrainer(
    mission.id,
    trainer.id
  );

  // Vérifier la conformité des documents
  const [documentTypes, trainerDocuments] = await Promise.all([
    documentTypeRepository.listRequired(),
    trainerDocumentRepository.listByTrainer(trainer.id),
  ]);

  const compliance = isTrainerCompliant({
    requiredDocTypes: documentTypes,
    trainerDocuments,
  });

  // Vérifier si le formateur peut postuler
  const { canApply, reason } = canApplyToMission({
    mission,
    existingApplication: existingApplication || null,
    trainerIsCompliant: compliance.isCompliant,
  });

  const getStatusBadge = () => {
    if (mission.status === "PUBLISHED") {
      return <Badge className="bg-primary/10 text-primary border-primary/20">Publiée</Badge>;
    }
    if (mission.status === "ASSIGNED") {
      return <Badge variant="secondary">Assignée</Badge>;
    }
    return <Badge variant="outline">{mission.status}</Badge>;
  };

  const getLocationLabel = () => {
    if (mission.locationType === "REMOTE") return "À distance";
    if (mission.locationType === "ONSITE") return "Sur site";
    return "Hybride";
  };

  const getApplicationStatus = () => {
    if (!existingApplication) return null;

    const statusConfig = {
      PENDING: { label: "En attente", variant: "outline" as const, icon: Clock },
      SHORTLISTED: { label: "Présélectionnée", variant: "secondary" as const, icon: CheckCircle2 },
      ACCEPTED: { label: "Acceptée", variant: "default" as const, icon: CheckCircle2 },
      REJECTED: { label: "Rejetée", variant: "destructive" as const, icon: XCircle },
      WITHDRAWN: { label: "Retirée", variant: "outline" as const, icon: XCircle },
    };

    const config = statusConfig[existingApplication.status as keyof typeof statusConfig];
    const Icon = config.icon;

    return (
      <Card className="border-l-4 border-l-primary">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Icon className="h-5 w-5" />
            Votre candidature
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Badge variant={config.variant}>{config.label}</Badge>
              <p className="text-sm text-muted-foreground mt-2">
                Postulée le {format(existingApplication.createdAt, "d MMMM yyyy", { locale: fr })}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="container max-w-5xl py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {mission.title}
            </h1>
            <div className="flex items-center gap-3 text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <User className="h-4 w-4" />
                {mission.client}
              </span>
              <span className="text-border">•</span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {getLocationLabel()}
              </span>
            </div>
          </div>
          {getStatusBadge()}
        </div>

        {/* Prix principal */}
        <div className="inline-flex items-baseline gap-2 bg-accent/10 px-4 py-2 rounded-lg">
          <Euro className="h-5 w-5 text-primary" />
          <span className="text-2xl font-bold text-primary">{mission.rate}€</span>
          <span className="text-muted-foreground">
            / {mission.rateType === "DAILY" ? "jour" : "heure"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne principale */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <Card>
            <CardHeader>
              <CardTitle>Description de la mission</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">
                {mission.description}
              </p>
            </CardContent>
          </Card>

          {/* Compétences requises */}
          {mission.skills && mission.skills.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Compétences requises</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {mission.skills.map((skill) => (
                    <Badge
                      key={skill.id}
                      className="bg-accent/20 text-accent-foreground hover:bg-accent/30"
                    >
                      {skill.name}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Sessions */}
          {mission.sessions && mission.sessions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Sessions planifiées ({mission.sessions.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mission.sessions.map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between p-3 rounded-lg border border-border"
                    >
                      <div className="flex items-center gap-3">
                        <Calendar className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">
                            {format(session.date, "EEEE d MMMM yyyy", { locale: fr })}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {session.startTime} - {session.endTime}
                            {session.room && ` • Salle ${session.room}`}
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline">{session.status}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Statut de candidature */}
          {getApplicationStatus()}

          {/* Informations clés */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Informations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Période</p>
                  <p className="text-sm text-muted-foreground">
                    {format(mission.startDate, "d MMM yyyy", { locale: fr })} -{" "}
                    {format(mission.endDate, "d MMM yyyy", { locale: fr })}
                  </p>
                </div>
              </div>

              {mission.address && (
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Localisation</p>
                    <p className="text-sm text-muted-foreground">{mission.address}</p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <Briefcase className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium">Sessions</p>
                  <p className="text-sm text-muted-foreground">
                    {mission.sessionsCount} session{mission.sessionsCount > 1 ? "s" : ""}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Bouton de candidature */}
          {!existingApplication && (
            <Card className={!canApply ? "border-destructive/50" : ""}>
              <CardContent className="pt-6">
                {!compliance.isCompliant && (
                  <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <p className="text-sm text-destructive font-medium mb-1">
                      Documents manquants
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Vous devez compléter vos documents pour postuler.
                    </p>
                  </div>
                )}
                <ApplyToMissionButton
                  missionId={mission.id}
                  canApply={canApply}
                  reason={reason}
                />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
