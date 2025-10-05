import { Mission } from "@/domain/mission/schema";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import Link from "next/link";

type Props = {
  mission: Mission;
};

export function MissionCard({ mission }: Props) {
  const getLocationBadge = () => {
    if (mission.locationType === "REMOTE") {
      return (
        <span className="text-xs text-primary font-medium">À distance</span>
      );
    }
    if (mission.locationType === "ONSITE") {
      return (
        <span className="text-xs text-muted-foreground font-medium">
          Sur site
        </span>
      );
    }
    return (
      <span className="text-xs text-muted-foreground font-medium">Hybride</span>
    );
  };

  return (
    <Link href={`/missions/${mission.id}`} className="block group">
      <div className="relative p-5 rounded-xl border border-border bg-card hover:border-primary/40 transition-all duration-200 hover:shadow-md">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground text-base line-clamp-2 group-hover:text-primary transition-colors">
              {mission.title}
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              {mission.client}
            </p>
          </div>
          {getLocationBadge()}
        </div>

        {/* Description */}
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {mission.description}
        </p>

        {/* Info Grid */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>
              {format(mission.startDate, "d MMM", { locale: fr })} -{" "}
              {format(mission.endDate, "d MMM yyyy", { locale: fr })}
            </span>
          </div>

          {mission.address && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span className="line-clamp-1">{mission.address}</span>
            </div>
          )}
        </div>

        {/* Skills */}
        {mission.skills && mission.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {mission.skills.slice(0, 3).map((skill) => (
              <span
                key={skill.id}
                className="inline-flex text-white items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-accent/20 "
              >
                {skill.name}
              </span>
            ))}
            {mission.skills.length > 3 && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-muted text-muted-foreground">
                +{mission.skills.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div>
            <span className="text-lg font-bold text-primary">
              {mission.rate}€
            </span>
            <span className="text-sm text-muted-foreground ml-1">
              / {mission.rateType === "DAILY" ? "jour" : "heure"}
            </span>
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
