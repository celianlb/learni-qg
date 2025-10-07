import { MissionCalendar } from "@/components/dashboard/MissionCalendar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  documentTypeRepository,
  trainerDocumentRepository,
} from "@/data/repositories/document.repository";
import { missionRepository } from "@/data/repositories/mission.repository";
import { planningNotionRepository } from "@/data/repositories/planning.notion.repository";
import { trainerNotionRepository } from "@/data/repositories/trainer.notion.repository";
import {
  getExpiringDocuments,
  isTrainerCompliant,
} from "@/domain/documents/use-cases";
import { type Mission } from "@/domain/mission/schema";
import { requireTrainerProfile } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
  AlertCircle,
  Briefcase,
  Calendar,
  CheckCircle,
  Clock,
  FileText,
  MapPin,
} from "lucide-react";
import Link from "next/link";

type ApplicationWithMission = {
  id: string;
  missionId: string;
  trainerId: string;
  status: string;
  createdAt: Date;
  mission: {
    id: string;
    title: string;
    client: string;
  };
};

export default async function Dashboard() {
  const { trainer, user } = await requireTrainerProfile();

  // Récupérer le formateur Notion via son email
  const trainerNotion = await trainerNotionRepository.findByEmail(user.email);

  // Récupérer les missions futures du formateur depuis Notion (si trouvé)
  const upcomingMissionsNotion = trainerNotion
    ? await planningNotionRepository.findUpcomingByFormateur(trainerNotion.id)
    : [];

  // Filtrer seulement les missions avec une date valide pour le calendrier
  const calendarMissions = upcomingMissionsNotion
    .filter((m) => m.date !== null)
    .map((m) => ({
      id: m.id,
      nom: m.nom,
      ecoleNom: m.ecoleNom,
      date: m.date!,
      horaire: m.horaire,
      adresse: m.adresse,
      status: m.status,
    }));

  // Récupérer les données du dashboard
  const [
    documentTypes,
    trainerDocuments,
    publishedMissions,
    rawApplications,
    upcomingSessions,
  ] = await Promise.all([
    documentTypeRepository.listRequired(),
    trainerDocumentRepository.listByTrainer(trainer.id),
    missionRepository.list({ status: "PUBLISHED", page: 1, limit: 3 }),
    prisma.application.findMany({
      where: { trainerId: trainer.id },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
    // Récupérer les sessions des missions assignées au formateur
    prisma.missionSession.findMany({
      where: {
        mission: {
          assignments: {
            some: {
              trainerId: trainer.id,
              status: { in: ["ACTIVE", "PENDING_SIGNATURE"] },
            },
          },
        },
        date: {
          gte: new Date(),
        },
        status: { in: ["SCHEDULED", "IN_PROGRESS"] },
      },
      include: {
        mission: true,
      },
      orderBy: {
        date: "asc",
      },
      take: 10,
    }),
  ]);

  // Enrichir les candidatures avec les données Notion
  const applicationsWithMissions = await Promise.all(
    rawApplications.map(async (app) => {
      const mission = await planningNotionRepository.findById(app.missionId);
      return mission
        ? {
            id: app.id,
            missionId: app.missionId,
            trainerId: app.trainerId,
            status: app.status,
            createdAt: app.createdAt,
            mission: {
              id: mission.id,
              title: mission.nom,
              client: mission.ecoleNom || "École",
            },
          }
        : null;
    })
  );

  // Filtrer les candidatures valides
  const applications: ApplicationWithMission[] =
    applicationsWithMissions.filter(
      (app): app is ApplicationWithMission => app !== null
    );

  // Vérifier la conformité
  const compliance = isTrainerCompliant({
    requiredDocTypes: documentTypes,
    trainerDocuments,
  });

  // Documents expirant bientôt (30 jours)
  const expiringDocs = getExpiringDocuments(trainerDocuments, 30);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12 max-w-7xl space-y-10">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold text-foreground">
            Bonjour {trainer.firstName}
          </h1>
          <p className="text-muted-foreground">Votre tableau de bord</p>
        </div>

        {/* Alertes */}
        {(!compliance.isCompliant || expiringDocs.length > 0) && (
          <div className="space-y-3">
            {!compliance.isCompliant && (
              <div className="flex items-start gap-3 p-4 rounded-lg border border-destructive/20 bg-destructive/5">
                <AlertCircle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground mb-1">
                    Documents requis manquants
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {compliance.missingDocs.join(", ")}
                  </p>
                </div>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="flex-shrink-0"
                >
                  <Link href="/documents">Compléter</Link>
                </Button>
              </div>
            )}

            {expiringDocs.length > 0 && (
              <div className="flex items-start gap-3 p-4 rounded-lg border border-amber-500/20 bg-amber-500/5">
                <Calendar className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground mb-1">
                    {expiringDocs.length} document(s) expirent bientôt
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {expiringDocs.map((d) => d.type.displayName).join(", ")}
                  </p>
                </div>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="flex-shrink-0"
                >
                  <Link href="/documents">Renouveler</Link>
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-6 rounded-lg border border-border bg-card">
            <div className="flex items-center gap-3">
              {compliance.isCompliant ? (
                <CheckCircle className="h-5 w-5 text-emerald-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-amber-600" />
              )}
              <div>
                <p className="text-sm text-muted-foreground">Conformité</p>
                <p className="text-xl font-semibold">
                  {compliance.isCompliant ? "Conforme" : "À mettre à jour"}
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-lg border border-border bg-card">
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Candidatures</p>
                <p className="text-xl font-semibold">{applications.length}</p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-lg border border-border bg-card">
            <div className="flex items-center gap-3">
              <Briefcase className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">
                  Missions disponibles
                </p>
                <p className="text-xl font-semibold">
                  {publishedMissions.total}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Calendrier des prochaines sessions */}
        {upcomingSessions.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Prochaines sessions</h2>
              <span className="text-sm text-muted-foreground">
                {upcomingSessions.length} session
                {upcomingSessions.length > 1 ? "s" : ""}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {upcomingSessions.map((session) => {
                const sessionDate = new Date(session.date);
                const isToday =
                  sessionDate.toDateString() === new Date().toDateString();
                const isTomorrow =
                  sessionDate.toDateString() ===
                  new Date(Date.now() + 86400000).toDateString();

                return (
                  <Link
                    key={session.id}
                    href={`/missions/${session.mission.id}`}
                    className="block p-4 rounded-lg border border-border bg-card hover:border-primary/40 transition-colors"
                  >
                    <div className="space-y-3">
                      {/* Date */}
                      <div className="flex items-center gap-2">
                        <div
                          className={`px-3 py-1.5 rounded-md text-center min-w-[60px] ${
                            isToday
                              ? "bg-primary/10 border border-primary/20"
                              : "bg-muted"
                          }`}
                        >
                          <p
                            className={`text-xs font-medium ${
                              isToday ? "text-primary" : "text-muted-foreground"
                            }`}
                          >
                            {format(sessionDate, "EEE", {
                              locale: fr,
                            }).toUpperCase()}
                          </p>
                          <p
                            className={`text-lg font-bold ${
                              isToday ? "text-primary" : "text-foreground"
                            }`}
                          >
                            {format(sessionDate, "dd", { locale: fr })}
                          </p>
                          <p
                            className={`text-xs ${
                              isToday ? "text-primary" : "text-muted-foreground"
                            }`}
                          >
                            {format(sessionDate, "MMM", { locale: fr })}
                          </p>
                        </div>
                        <div className="flex-1 min-w-0">
                          {isToday && (
                            <Badge
                              variant="default"
                              className="bg-primary text-xs mb-1"
                            >
                              Aujourd'hui
                            </Badge>
                          )}
                          {isTomorrow && (
                            <Badge variant="outline" className="text-xs mb-1">
                              Demain
                            </Badge>
                          )}
                          <p className="font-medium text-sm truncate">
                            {session.mission.title}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {session.mission.client}
                          </p>
                        </div>
                      </div>

                      {/* Horaires et lieu */}
                      <div className="space-y-1.5 text-xs text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5" />
                          <span>
                            {session.startTime} - {session.endTime}
                          </span>
                        </div>
                        {session.mission.address && (
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5" />
                            <span className="truncate">
                              {session.mission.address}
                            </span>
                          </div>
                        )}
                        {session.room && (
                          <div className="flex items-center gap-2">
                            <span className="font-medium">Salle:</span>
                            <span>{session.room}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Calendrier & Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Calendrier des missions */}
          {calendarMissions.length > 0 && (
            <MissionCalendar missions={calendarMissions} />
          )}

          {/* Candidatures */}
          {applications.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Mes candidatures</h2>
                <Button asChild variant="ghost" size="sm">
                  <Link
                    href="/applications"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    Tout voir
                  </Link>
                </Button>
              </div>
              <div className="space-y-2">
                {applications.map((app: ApplicationWithMission) => (
                  <Link
                    key={app.id}
                    href={`/missions/${app.missionId}`}
                    className="block p-4 rounded-lg border border-border bg-card hover:border-primary/40 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">
                          {app.mission.title}
                        </p>
                        <p className="text-sm text-muted-foreground truncate">
                          {app.mission.client}
                        </p>
                      </div>
                      <Badge
                        variant={
                          app.status === "ACCEPTED" ? "default" : "outline"
                        }
                        className="flex-shrink-0"
                      >
                        {app.status === "PENDING" && "En attente"}
                        {app.status === "SHORTLISTED" && "Présélectionnée"}
                        {app.status === "ACCEPTED" && "Acceptée"}
                        {app.status === "REJECTED" && "Rejetée"}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Missions */}
          {publishedMissions.missions.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Missions disponibles</h2>
                <Button asChild variant="ghost" size="sm">
                  <Link
                    href="/missions"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    Tout voir
                  </Link>
                </Button>
              </div>
              <div className="space-y-2">
                {publishedMissions.missions.map((mission: Mission) => (
                  <Link
                    key={mission.id}
                    href={`/missions/${mission.id}`}
                    className="block p-4 rounded-lg border border-border bg-card hover:border-primary/40 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{mission.title}</p>
                        <p className="text-sm text-muted-foreground truncate">
                          {mission.client}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-semibold text-primary">
                          {mission.rate}€
                        </p>
                        <p className="text-xs text-muted-foreground">
                          /{mission.rateType === "DAILY" ? "jour" : "heure"}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
