"use client";

import { useState } from "react";
import { PlanningNotion } from "@/data/repositories/planning.notion.repository";
import { MissionFilters } from "./MissionFilters";
import { MissionCard } from "./MissionCard";

type Props = {
  initialMissions: PlanningNotion[];
};

export function MissionsPageClient({ initialMissions }: Props) {
  const [filteredMissions, setFilteredMissions] = useState(initialMissions);

  return (
    <>
      <MissionFilters
        missions={initialMissions}
        onFilteredChange={setFilteredMissions}
      />

      {filteredMissions.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-muted-foreground mb-2">
            Aucune mission trouvée
          </div>
          <p className="text-sm text-muted-foreground">
            Essayez de modifier les filtres
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMissions.map((mission) => (
            <MissionCard key={mission.id} mission={mission} />
          ))}
        </div>
      )}
    </>
  );
}
