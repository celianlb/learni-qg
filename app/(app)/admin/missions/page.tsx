import { requireAdmin } from "@/lib/auth";
import { missionRepository } from "@/data/repositories/mission.repository";
import { MissionCard } from "@/components/mission/MissionCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlusCircle, Briefcase } from "lucide-react";
import Link from "next/link";

export default async function AdminMissionsPage() {
  await requireAdmin();

  // Récupérer toutes les missions par statut
  const [draftMissions, publishedMissions, assignedMissions] = await Promise.all([
    missionRepository.list({ status: "DRAFT", page: 1, limit: 50 }),
    missionRepository.list({ status: "PUBLISHED", page: 1, limit: 50 }),
    missionRepository.list({ status: "ASSIGNED", page: 1, limit: 50 }),
  ]);

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestion des missions</h1>
          <p className="text-muted-foreground mt-2">
            Créez et gérez les missions de formation
          </p>
        </div>
        <Button asChild style={{ backgroundColor: "#4A6CF6" }}>
          <Link href="/admin/missions/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Nouvelle mission
          </Link>
        </Button>
      </div>

      <Tabs defaultValue="published" className="w-full">
        <TabsList>
          <TabsTrigger value="published">
            Publiées ({publishedMissions.total})
          </TabsTrigger>
          <TabsTrigger value="draft">
            Brouillons ({draftMissions.total})
          </TabsTrigger>
          <TabsTrigger value="assigned">
            Attribuées ({assignedMissions.total})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="published" className="mt-6">
          {publishedMissions.missions.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucune mission publiée</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {publishedMissions.missions.map((mission) => (
                <MissionCard key={mission.id} mission={mission} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="draft" className="mt-6">
          {draftMissions.missions.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucun brouillon</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {draftMissions.missions.map((mission) => (
                <MissionCard key={mission.id} mission={mission} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="assigned" className="mt-6">
          {assignedMissions.missions.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Aucune mission attribuée</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {assignedMissions.missions.map((mission) => (
                <MissionCard key={mission.id} mission={mission} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
