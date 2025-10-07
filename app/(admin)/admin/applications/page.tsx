import { requireStaff } from "@/lib/auth";
import { applicationRepository } from "@/data/repositories/mission.repository";
import { planningNotionRepository } from "@/data/repositories/planning.notion.repository";
import prisma from "@/lib/prisma";
import { ApplicationReviewCard } from "@/components/admin/ApplicationReviewCard";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText } from "lucide-react";

export default async function AdminApplicationsPage() {
  await requireStaff();

  // Récupérer toutes les candidatures groupées par statut
  const [pendingApps, shortlistedApps, acceptedApps] = await Promise.all([
    prisma.application.findMany({
      where: { status: "PENDING" },
      include: {
        trainer: {
          include: {
            user: { select: { email: true } },
          },
        },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.application.findMany({
      where: { status: "SHORTLISTED" },
      include: {
        trainer: {
          include: {
            user: { select: { email: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.application.findMany({
      where: { status: "ACCEPTED" },
      include: {
        trainer: {
          include: {
            user: { select: { email: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  // Enrichir avec les données Notion
  const enrichWithMissions = async (apps: any[]) => {
    return Promise.all(
      apps.map(async (app) => {
        const mission = await planningNotionRepository.findById(app.missionId);
        return {
          ...app,
          mission: mission
            ? {
                id: mission.id,
                title: mission.nom,
                startDate: mission.date || new Date(),
                endDate: mission.date || new Date(),
              }
            : null,
        };
      })
    );
  };

  const [pendingWithMissions, shortlistedWithMissions, acceptedWithMissions] =
    await Promise.all([
      enrichWithMissions(pendingApps),
      enrichWithMissions(shortlistedApps),
      enrichWithMissions(acceptedApps),
    ]);

  // Filtrer celles dont la mission existe encore
  const validPending = pendingWithMissions.filter((a) => a.mission);
  const validShortlisted = shortlistedWithMissions.filter((a) => a.mission);
  const validAccepted = acceptedWithMissions.filter((a) => a.mission);

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gestion des candidatures</h1>
        <p className="text-muted-foreground mt-2">
          Examinez et validez les candidatures des formateurs
        </p>
      </div>

      <Tabs defaultValue="pending" className="w-full">
        <TabsList>
          <TabsTrigger value="pending">
            En attente ({validPending.length})
          </TabsTrigger>
          <TabsTrigger value="shortlisted">
            Présélectionnées ({validShortlisted.length})
          </TabsTrigger>
          <TabsTrigger value="accepted">
            Acceptées ({validAccepted.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-6">
          {validPending.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucune candidature en attente</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {validPending.map((app) => (
                <ApplicationReviewCard key={app.id} application={app as any} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="shortlisted" className="mt-6">
          {validShortlisted.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucune candidature présélectionnée</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {validShortlisted.map((app) => (
                <ApplicationReviewCard key={app.id} application={app as any} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="accepted" className="mt-6">
          {validAccepted.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucune candidature acceptée</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {validAccepted.map((app) => (
                <ApplicationReviewCard key={app.id} application={app as any} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
