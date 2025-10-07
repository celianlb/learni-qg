import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { applicationRepository } from "@/data/repositories/mission.repository";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Clock, User, Calendar, FileText } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Gestion des candidatures | Admin",
  description: "Gérez les candidatures des formateurs",
};

export default async function CandidaturesAdminPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  // TODO: Vérifier que l'utilisateur est admin
  // const user = await userRepository.findById(userId);
  // if (user?.role !== "ADMIN") {
  //   redirect("/");
  // }

  // Récupérer les candidatures en attente
  // TODO: Gérer l'erreur si Prisma n'est pas accessible
  let pendingApplications: Awaited<ReturnType<typeof applicationRepository.listPending>> = [];

  try {
    pendingApplications = await applicationRepository.listPending();
  } catch (error) {
    console.error("Erreur récupération candidatures:", error);
  }

  const getStatusBadge = (status: string) => {
    const config = {
      PENDING: { label: "En attente", variant: "outline" as const },
      SHORTLISTED: { label: "Présélectionnée", variant: "secondary" as const },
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
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Gestion des candidatures</h1>
        <p className="text-muted-foreground mt-2">
          Consultez et gérez les candidatures des formateurs
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              En attente
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingApplications.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Cette semaine
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                pendingApplications.filter(
                  (app) =>
                    new Date(app.createdAt) >
                    new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                ).length
              }
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Aujourd'hui
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                pendingApplications.filter((app) => {
                  const today = new Date();
                  const appDate = new Date(app.createdAt);
                  return (
                    appDate.getDate() === today.getDate() &&
                    appDate.getMonth() === today.getMonth() &&
                    appDate.getFullYear() === today.getFullYear()
                  );
                }).length
              }
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Liste des candidatures */}
      <Card>
        <CardHeader>
          <CardTitle>Candidatures en attente</CardTitle>
        </CardHeader>
        <CardContent>
          {pendingApplications.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                Aucune candidature en attente
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingApplications.map((application: any) => (
                <div
                  key={application.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">
                        {application.trainer?.firstName}{" "}
                        {application.trainer?.lastName}
                      </span>
                      {getStatusBadge(application.status)}
                    </div>

                    {application.mission && (
                      <div className="text-sm text-muted-foreground mb-1">
                        Mission : {application.mission.title}
                      </div>
                    )}

                    {application.coverNote && (
                      <div className="text-sm text-muted-foreground line-clamp-2 mt-2">
                        {application.coverNote}
                      </div>
                    )}

                    <div className="text-xs text-muted-foreground mt-2">
                      Postulé le{" "}
                      {format(application.createdAt, "d MMMM yyyy à HH:mm", {
                        locale: fr,
                      })}
                    </div>
                  </div>

                  <div className="flex gap-2 ml-4">
                    <Link href={`/admin/candidatures/${application.id}`}>
                      <Button size="sm">Examiner</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
