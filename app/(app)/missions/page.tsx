import { missionRepository } from "@/data/repositories/mission.repository";
import { MissionCard } from "@/components/mission/MissionCard";

export default async function MissionsPage() {
  const { missions } = await missionRepository.list({
    status: "PUBLISHED",
    page: 1,
    limit: 20,
  });

  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Missions disponibles</h1>
        <p className="text-muted-foreground mt-2">
          Parcourez les formations et interventions disponibles
        </p>
      </div>

      {missions.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          Aucune mission disponible pour le moment
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {missions.map((mission) => (
            <MissionCard key={mission.id} mission={mission} />
          ))}
        </div>
      )}
    </div>
  );
}
