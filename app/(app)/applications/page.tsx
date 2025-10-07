import { ApplicationCard } from "@/components/applications/ApplicationCard";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { planningNotionRepository } from "@/data/repositories/planning.notion.repository";
import { requireTrainerProfile } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { CheckCircle, Clock, FileText, XCircle } from "lucide-react";

export default async function ApplicationsPage() {
  const { trainer } = await requireTrainerProfile();

  // Récupérer les candidatures du formateur
  const applications = await prisma.application.findMany({
    where: { trainerId: trainer.id },
    orderBy: { createdAt: "desc" },
  });

  // Enrichir avec les données Notion
  const applicationsWithMissions = await Promise.all(
    applications.map(async (app) => {
      const mission = await planningNotionRepository.findById(app.missionId);
      return {
        ...app,
        mission: mission
          ? {
              id: mission.id,
              title: mission.nom,
              client: mission.ecoleNom || "École",
              locationType: mission.status || "Sur site",
              address: mission.adresse,
              rate: mission.tjmFormateur || mission.tauxHoraire || 0,
              rateType: mission.tjmFormateur ? "DAILY" : "HOURLY",
              currency: "EUR",
              startDate: mission.date || new Date(),
              endDate: mission.date || new Date(),
              skills: [],
            }
          : null,
      };
    })
  );

  // Filtrer les candidatures dont la mission n'existe plus
  const validApplications = applicationsWithMissions.filter(
    (app) => app.mission !== null
  );

  // Grouper par statut
  const pendingApplications = validApplications.filter(
    (app) => app.status === "PENDING"
  );
  const acceptedApplications = validApplications.filter(
    (app) => app.status === "ACCEPTED"
  );
  const rejectedApplications = validApplications.filter(
    (app) => app.status === "REJECTED"
  );

  // Statistiques
  const stats = {
    total: validApplications.length,
    pending: pendingApplications.length,
    accepted: acceptedApplications.length,
    rejected: rejectedApplications.length,
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mes candidatures</h1>
        <p className="text-muted-foreground mt-2">
          Suivez l&apos;état de vos candidatures aux missions
        </p>
      </div>

      {/* Statistiques */}
      {validApplications.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{stats.total}</p>
                  <p className="text-sm text-muted-foreground">Total</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-amber-600" />
                <div>
                  <p className="text-2xl font-bold">{stats.pending}</p>
                  <p className="text-sm text-muted-foreground">En attente</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-emerald-600" />
                <div>
                  <p className="text-2xl font-bold">{stats.accepted}</p>
                  <p className="text-sm text-muted-foreground">Acceptées</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <XCircle className="h-5 w-5 text-destructive" />
                <div>
                  <p className="text-2xl font-bold">{stats.rejected}</p>
                  <p className="text-sm text-muted-foreground">Rejetées</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {validApplications.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Aucune candidature pour le moment</p>
            <p className="text-sm mt-2">
              Parcourez les{" "}
              <a href="/missions" className="text-primary underline">
                missions disponibles
              </a>{" "}
              pour candidater
            </p>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="all" className="w-full">
          <TabsList>
            <TabsTrigger value="all" className="cursor-pointer">
              Toutes{" "}
              <Badge variant="secondary" className="ml-2">
                {stats.total}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="pending" className="cursor-pointer">
              En attente{" "}
              <Badge variant="secondary" className="ml-2">
                {stats.pending}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="accepted" className="cursor-pointer">
              Acceptées{" "}
              <Badge variant="secondary" className="ml-2">
                {stats.accepted}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="rejected" className="cursor-pointer">
              Rejetées{" "}
              <Badge variant="secondary" className="ml-2">
                {stats.rejected}
              </Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            <div className="grid grid-cols-1 gap-4">
              {validApplications.map((application) => (
                <ApplicationCard
                  key={application.id}
                  application={application as any}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="pending" className="mt-6">
            {pendingApplications.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucune candidature en attente</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {pendingApplications.map((application) => (
                  <ApplicationCard
                    key={application.id}
                    application={application as any}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="accepted" className="mt-6">
            {acceptedApplications.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucune candidature acceptée</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {acceptedApplications.map((application) => (
                  <ApplicationCard
                    key={application.id}
                    application={application as any}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="rejected" className="mt-6">
            {rejectedApplications.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <XCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucune candidature rejetée</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {rejectedApplications.map((application) => (
                  <ApplicationCard
                    key={application.id}
                    application={application as any}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
