import { requireStaff } from "@/lib/auth";
import { planningNotionRepository } from "@/data/repositories/planning.notion.repository";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Calendar,
  MapPin,
  Building2,
  Euro,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default async function AdminMissionsPage() {
  await requireStaff();

  // Récupérer toutes les missions depuis Notion
  const allMissions = await planningNotionRepository.listAll();

  // Séparer par statut temporel
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingMissions = allMissions.filter(
    (m) => m.date && m.date >= today
  );
  const pastMissions = allMissions.filter((m) => m.date && m.date < today);
  const noDateMissions = allMissions.filter((m) => !m.date);

  const stats = {
    total: allMissions.length,
    upcoming: upcomingMissions.length,
    past: pastMissions.length,
    noDate: noDateMissions.length,
  };

  function MissionCard({ mission }: { mission: typeof allMissions[0] }) {
    return (
      <Card className="hover:border-primary/40 transition-colors">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold truncate">{mission.nom}</h3>
              {mission.ecoleNom && (
                <p className="text-sm text-muted-foreground truncate">
                  {mission.ecoleNom}
                </p>
              )}
            </div>
            {mission.status && (
              <Badge variant="outline" className="flex-shrink-0">
                {mission.status}
              </Badge>
            )}
          </div>

          <div className="space-y-2 text-sm text-muted-foreground">
            {mission.date && (
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 flex-shrink-0" />
                <span>{format(mission.date, "d MMMM yyyy", { locale: fr })}</span>
              </div>
            )}

            {mission.horaire && (
              <div className="flex items-center gap-2">
                <span className="text-xs">{mission.horaire}</span>
              </div>
            )}

            {mission.adresse && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{mission.adresse}</span>
              </div>
            )}

            {(mission.tjmFormateur || mission.tauxHoraire) && (
              <div className="flex items-center gap-2">
                <Euro className="h-4 w-4 flex-shrink-0" />
                <span>
                  {mission.tjmFormateur || mission.tauxHoraire}€ /{" "}
                  {mission.tjmFormateur ? "jour" : "heure"}
                </span>
              </div>
            )}

            {mission.niveau && (
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">
                  {mission.niveau}
                </Badge>
              </div>
            )}
          </div>

          <div className="flex gap-2 mt-4 pt-3 border-t">
            <Button asChild variant="outline" size="sm" className="flex-1">
              <Link href={`/admin/missions/${mission.id}`}>Détails</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  function MissionList({ missions }: { missions: typeof allMissions }) {
    if (missions.length === 0) {
      return (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Aucune mission dans cette catégorie</p>
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {missions.map((mission) => (
          <MissionCard key={mission.id} mission={mission} />
        ))}
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestion des missions</h1>
          <p className="text-muted-foreground mt-2">
            Gérez les formations et sessions depuis Notion
          </p>
        </div>
        <Button asChild>
          <a
            href="https://www.notion.so"
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            Ouvrir Notion
          </a>
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Building2 className="h-5 w-5 text-primary" />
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
              <Calendar className="h-5 w-5 text-emerald-600" />
              <div>
                <p className="text-2xl font-bold">{stats.upcoming}</p>
                <p className="text-sm text-muted-foreground">À venir</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-2xl font-bold">{stats.past}</p>
                <p className="text-sm text-muted-foreground">Passées</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-amber-600" />
              <div>
                <p className="text-2xl font-bold">{stats.noDate}</p>
                <p className="text-sm text-muted-foreground">Sans date</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Info Notion */}
      <Card className="border-blue-200 bg-blue-50/50 dark:bg-blue-950/20">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
              <Building2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <p className="font-medium mb-1">Source de données : Notion</p>
              <p className="text-sm text-muted-foreground">
                Les missions sont synchronisées depuis votre base de données
                Notion Planning. Pour créer ou modifier une mission, utilisez
                directement Notion. Les changements apparaîtront automatiquement
                ici.
              </p>
              <Button asChild variant="link" className="px-0 mt-2">
                <a
                  href="https://www.notion.so"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ouvrir Notion →
                </a>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Onglets */}
      <Tabs defaultValue="upcoming" className="w-full">
        <TabsList>
          <TabsTrigger value="upcoming">
            À venir <Badge variant="secondary" className="ml-2">{stats.upcoming}</Badge>
          </TabsTrigger>
          <TabsTrigger value="past">
            Passées <Badge variant="secondary" className="ml-2">{stats.past}</Badge>
          </TabsTrigger>
          <TabsTrigger value="all">
            Toutes <Badge variant="secondary" className="ml-2">{stats.total}</Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="mt-6">
          <MissionList missions={upcomingMissions} />
        </TabsContent>

        <TabsContent value="past" className="mt-6">
          <MissionList missions={pastMissions} />
        </TabsContent>

        <TabsContent value="all" className="mt-6">
          <MissionList missions={allMissions} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
