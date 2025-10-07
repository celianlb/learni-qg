import { requireStaff } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { planningNotionRepository } from "@/data/repositories/planning.notion.repository";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Users,
  FileText,
  Calendar,
  CheckCircle,
  Clock,
  XCircle,
  AlertTriangle,
  TrendingUp,
  Briefcase,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default async function AdminDashboard() {
  await requireStaff();

  // Récupérer les statistiques
  const [
    totalTrainers,
    totalApplications,
    pendingApplications,
    acceptedApplications,
    rejectedApplications,
    pendingDocuments,
    allMissions,
    recentApplications,
  ] = await Promise.all([
    prisma.trainer.count(),
    prisma.application.count(),
    prisma.application.count({ where: { status: "PENDING" } }),
    prisma.application.count({ where: { status: "ACCEPTED" } }),
    prisma.application.count({ where: { status: "REJECTED" } }),
    prisma.trainerDocument.count({
      where: {
        OR: [{ status: "PENDING" }, { status: "REJECTED" }],
      },
    }),
    planningNotionRepository.listAll(),
    prisma.application.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        trainer: {
          include: {
            user: { select: { email: true } },
          },
        },
      },
    }),
  ]);

  // Enrichir les candidatures récentes avec les données Notion
  const enrichedApplications = await Promise.all(
    recentApplications.map(async (app) => {
      const mission = await planningNotionRepository.findById(app.missionId);
      return {
        ...app,
        mission: mission
          ? {
              id: mission.id,
              nom: mission.nom,
              ecoleNom: mission.ecoleNom,
              date: mission.date,
            }
          : null,
      };
    })
  );

  const validRecentApplications = enrichedApplications.filter((app) => app.mission !== null);

  // Missions futures (prochains 30 jours)
  const today = new Date();
  const in30Days = new Date();
  in30Days.setDate(in30Days.getDate() + 30);

  const upcomingMissions = allMissions.filter(
    (m) => m.date && m.date >= today && m.date <= in30Days
  );

  const stats = [
    {
      title: "Formateurs",
      value: totalTrainers,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      href: "/admin/trainers",
    },
    {
      title: "Candidatures en attente",
      value: pendingApplications,
      icon: Clock,
      color: "text-amber-600",
      bgColor: "bg-amber-100",
      href: "/admin/applications",
    },
    {
      title: "Documents à valider",
      value: pendingDocuments,
      icon: FileText,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
      href: "/admin/documents",
    },
    {
      title: "Missions à venir",
      value: upcomingMissions.length,
      icon: Calendar,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100",
      href: "/admin/missions",
    },
  ];

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard Admin</h1>
        <p className="text-muted-foreground mt-2">
          Vue d&apos;ensemble de la plateforme
        </p>
      </div>

      {/* Statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Link key={stat.title} href={stat.href}>
            <Card className="hover:border-primary/40 transition-colors cursor-pointer">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                    <stat.icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Graphiques de statistiques */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Candidatures</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-600" />
                <span className="text-sm">En attente</span>
              </div>
              <Badge variant="secondary">{pendingApplications}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-emerald-600" />
                <span className="text-sm">Acceptées</span>
              </div>
              <Badge variant="secondary">{acceptedApplications}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-destructive" />
                <span className="text-sm">Rejetées</span>
              </div>
              <Badge variant="secondary">{rejectedApplications}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Missions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-primary" />
                <span className="text-sm">Total</span>
              </div>
              <Badge variant="secondary">{allMissions.length}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-emerald-600" />
                <span className="text-sm">30 prochains jours</span>
              </div>
              <Badge variant="secondary">{upcomingMissions.length}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Activité</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-blue-600" />
                <span className="text-sm">Candidatures totales</span>
              </div>
              <Badge variant="secondary">{totalApplications}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <span className="text-sm">Actions requises</span>
              </div>
              <Badge variant="destructive">
                {pendingApplications + pendingDocuments}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Candidatures récentes en attente */}
      {validRecentApplications.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Candidatures récentes</CardTitle>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/applications">Voir toutes</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {validRecentApplications.map((app) => (
                <Link
                  key={app.id}
                  href={`/admin/applications/${app.id}`}
                  className="block p-4 rounded-lg border border-border hover:border-primary/40 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">
                        {app.mission?.nom || "Mission"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {app.trainer.firstName} {app.trainer.lastName} •{" "}
                        {app.trainer.user.email}
                      </p>
                      {app.mission?.date && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Mission: {format(app.mission.date, "d MMM yyyy", { locale: fr })}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <Badge variant="outline">
                        <Clock className="h-3 w-3 mr-1" />
                        En attente
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {format(app.createdAt, "d MMM", { locale: fr })}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions rapides */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Button asChild variant="outline" className="h-auto py-4">
          <Link href="/admin/applications" className="flex flex-col items-center gap-2">
            <FileText className="h-6 w-6" />
            <span>Gérer les candidatures</span>
          </Link>
        </Button>

        <Button asChild variant="outline" className="h-auto py-4">
          <Link href="/admin/documents" className="flex flex-col items-center gap-2">
            <CheckCircle className="h-6 w-6" />
            <span>Valider les documents</span>
          </Link>
        </Button>

        <Button asChild variant="outline" className="h-auto py-4">
          <Link href="/admin/missions" className="flex flex-col items-center gap-2">
            <Briefcase className="h-6 w-6" />
            <span>Gérer les missions</span>
          </Link>
        </Button>
      </div>
    </div>
  );
}
