import { requireTrainerProfile } from "@/lib/auth";
import { documentTypeRepository, trainerDocumentRepository } from "@/data/repositories/document.repository";
import { missionRepository } from "@/data/repositories/mission.repository";
import { isTrainerCompliant, getExpiringDocuments } from "@/domain/documents/use-cases";
import { type Mission } from "@/domain/mission/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle, FileText, Briefcase, Calendar } from "lucide-react";
import Link from "next/link";
import prisma from "@/lib/prisma";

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
  const { trainer } = await requireTrainerProfile();

  // Récupérer les données du dashboard
  const [documentTypes, trainerDocuments, publishedMissions, rawApplications] = await Promise.all([
    documentTypeRepository.listRequired(),
    trainerDocumentRepository.listByTrainer(trainer.id),
    missionRepository.list({ status: "PUBLISHED", page: 1, limit: 3 }),
    prisma.application.findMany({
      where: { trainerId: trainer.id },
      include: { mission: true },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
  ]);

  const applications: ApplicationWithMission[] = rawApplications.map((app): ApplicationWithMission => ({
    id: app.id,
    missionId: app.missionId,
    trainerId: app.trainerId,
    status: app.status,
    createdAt: app.createdAt,
    mission: {
      id: app.mission.id,
      title: app.mission.title,
      client: app.mission.client,
    },
  }));

  // Vérifier la conformité
  const compliance = isTrainerCompliant({
    requiredDocTypes: documentTypes,
    trainerDocuments,
  });

  // Documents expirant bientôt (30 jours)
  const expiringDocs = getExpiringDocuments(trainerDocuments, 30);

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">
          Bonjour, {trainer.firstName} {trainer.lastName} 👋
        </h1>
        <p className="text-muted-foreground mt-2">
          Voici un aperçu de votre activité
        </p>
      </div>

      {/* Alertes */}
      {(!compliance.isCompliant || expiringDocs.length > 0) && (
        <div className="space-y-3">
          {!compliance.isCompliant && (
            <Card className="border-orange-500 bg-orange-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2 text-orange-700">
                  <AlertCircle className="h-5 w-5" />
                  Action requise : conformité documentaire
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {compliance.missingDocs.length > 0 && (
                  <p className="text-sm">
                    <span className="font-medium">Documents manquants :</span>{" "}
                    {compliance.missingDocs.join(", ")}
                  </p>
                )}
                {compliance.expiredDocs.length > 0 && (
                  <p className="text-sm">
                    <span className="font-medium">Documents expirés :</span>{" "}
                    {compliance.expiredDocs.join(", ")}
                  </p>
                )}
                <Button asChild size="sm" className="mt-2" style={{ backgroundColor: "#4A6CF6" }}>
                  <Link href="/documents">Mettre à jour mes documents</Link>
                </Button>
              </CardContent>
            </Card>
          )}

          {expiringDocs.length > 0 && (
            <Card className="border-yellow-500 bg-yellow-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2 text-yellow-700">
                  <Calendar className="h-5 w-5" />
                  {expiringDocs.length} document(s) expire(nt) bientôt
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="text-sm space-y-1">
                  {expiringDocs.map((doc) => (
                    <li key={doc.id}>
                      • {doc.type.displayName} (expire le{" "}
                      {doc.expiresAt?.toLocaleDateString("fr-FR")})
                    </li>
                  ))}
                </ul>
                <Button asChild size="sm" variant="outline" className="mt-2">
                  <Link href="/documents">Voir mes documents</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Stats rapides */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Conformité documentaire
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {compliance.isCompliant ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span className="text-2xl font-bold text-green-600">Conforme</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-5 w-5 text-orange-600" />
                  <span className="text-2xl font-bold text-orange-600">À jour</span>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Candidatures actives
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              <span className="text-2xl font-bold">{applications.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Missions disponibles
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-purple-600" />
              <span className="text-2xl font-bold">{publishedMissions.total}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Candidatures récentes */}
      {applications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Mes candidatures récentes</CardTitle>
            <CardDescription>
              Les 3 dernières candidatures soumises
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {applications.map((app: ApplicationWithMission) => (
              <div
                key={app.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition"
              >
                <div className="flex-1">
                  <p className="font-medium">{app.mission.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {app.mission.client}
                  </p>
                </div>
                <Badge variant={app.status === "ACCEPTED" ? "default" : "outline"}>
                  {app.status === "PENDING" && "En attente"}
                  {app.status === "SHORTLISTED" && "Présélectionnée"}
                  {app.status === "ACCEPTED" && "Acceptée"}
                  {app.status === "REJECTED" && "Rejetée"}
                </Badge>
              </div>
            ))}
            <Button asChild variant="outline" className="w-full">
              <Link href="/applications">Voir toutes mes candidatures</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Missions suggérées */}
      {publishedMissions.missions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Missions disponibles</CardTitle>
            <CardDescription>
              Nouvelles opportunités qui pourraient vous intéresser
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {publishedMissions.missions.map((mission: Mission) => (
              <div
                key={mission.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition"
              >
                <div className="flex-1">
                  <p className="font-medium">{mission.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {mission.client} • {mission.rate} {mission.currency} /{" "}
                    {mission.rateType === "DAILY" ? "jour" : "heure"}
                  </p>
                </div>
                <Button asChild size="sm" style={{ backgroundColor: "#4A6CF6" }}>
                  <Link href={`/missions/${mission.id}`}>Voir</Link>
                </Button>
              </div>
            ))}
            <Button asChild variant="outline" className="w-full">
              <Link href="/missions">Voir toutes les missions</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
