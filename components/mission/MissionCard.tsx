import { PlanningNotion } from "@/data/repositories/planning.notion.repository";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import Link from "next/link";

type Props = {
  mission: PlanningNotion;
};

export function MissionCard({ mission }: Props) {
  const getLocationBadge = () => {
    if (mission.status === "Distanciel") {
      return (
        <span className="text-xs text-primary font-medium">À distance</span>
      );
    }
    if (mission.status === "Présentiel") {
      return (
        <span className="text-xs text-muted-foreground font-medium">
          Sur site
        </span>
      );
    }
    return (
      <span className="text-xs text-muted-foreground font-medium">
        {mission.status || "N/A"}
      </span>
    );
  };

  return (
    <Link href={`/missions/${mission.id}`} className="block group">
      <div className="relative p-5 rounded-xl border border-border bg-card hover:border-primary/40 transition-all duration-200 hover:shadow-md">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground text-base line-clamp-2 group-hover:text-primary transition-colors">
              {mission.nom}
            </h3>
            {mission.niveau && (
              <p className="text-sm text-muted-foreground mt-1">
                Niveau: {mission.niveau}
              </p>
            )}
          </div>
          {getLocationBadge()}
        </div>

        {/* Description */}
        {mission.commentaire && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
            {mission.commentaire}
          </p>
        )}

        {/* Info Grid */}
        <div className="space-y-2 mb-4">
          {mission.date && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>{format(mission.date, "d MMM yyyy", { locale: fr })}</span>
            </div>
          )}

          {mission.adresse && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span className="line-clamp-1">{mission.adresse}</span>
            </div>
          )}

          {mission.horaire && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="font-medium">Horaire:</span>
              <span>{mission.horaire}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div>
            {mission.tjmFormateur ? (
              <>
                <span className="text-lg font-bold text-primary">
                  {mission.tjmFormateur}€
                </span>
                <span className="text-sm text-muted-foreground ml-1">/ jour</span>
              </>
            ) : (
              <span className="text-sm text-muted-foreground">TJM à définir</span>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-primary text-sm font-medium group-hover:gap-2 transition-all">
            Voir plus
            <ArrowRight className="h-4 w-4" />
          </div>
        </div>
      </div>
    </Link>
  );
}
