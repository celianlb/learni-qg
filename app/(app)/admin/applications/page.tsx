import { requireStaff } from "@/lib/auth";
import { applicationRepository } from "@/data/repositories/mission.repository";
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
        mission: true,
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
        mission: true,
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
        mission: true,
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
            En attente ({pendingApps.length})
          </TabsTrigger>
          <TabsTrigger value="shortlisted">
            Présélectionnées ({shortlistedApps.length})
          </TabsTrigger>
          <TabsTrigger value="accepted">
            Acceptées ({acceptedApps.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-6">
          {pendingApps.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucune candidature en attente</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {pendingApps.map((app) => (
                <ApplicationReviewCard key={app.id} application={app} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="shortlisted" className="mt-6">
          {shortlistedApps.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucune candidature présélectionnée</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {shortlistedApps.map((app) => (
                <ApplicationReviewCard key={app.id} application={app} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="accepted" className="mt-6">
          {acceptedApps.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucune candidature acceptée</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {acceptedApps.map((app) => (
                <ApplicationReviewCard key={app.id} application={app} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
