import { planningNotionRepository } from "@/data/repositories/planning.notion.repository";
import { MissionsPageClient } from "@/components/mission/MissionsPageClient";

export default async function MissionsPage() {
  // Récupérer uniquement les missions sans formateur (optimisé avec filtre Notion)
  const missionsDisponibles = await planningNotionRepository.findWithoutTrainer();

  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Missions disponibles</h1>
        <p className="text-muted-foreground mt-2">
          Formations sans formateur assigné (à partir d&apos;aujourd&apos;hui)
        </p>
      </div>

      {missionsDisponibles.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-muted-foreground mb-2">
            Aucune mission disponible pour le moment
          </div>
          <p className="text-sm text-muted-foreground">
            Toutes les formations à venir ont déjà un formateur assigné
          </p>
        </div>
      ) : (
        <MissionsPageClient initialMissions={missionsDisponibles} />
      )}
    </div>
  );
}
