import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Mission } from "@/domain/mission/schema";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Briefcase, Calendar, Euro, MapPin } from "lucide-react";
import Link from "next/link";

type Props = {
  mission: Mission;
};

export function MissionCard({ mission }: Props) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg line-clamp-2">
            {mission.title}
          </CardTitle>
          <Badge
            variant={
              mission.locationType === "REMOTE" ? "secondary" : "default"
            }
          >
            {mission.locationType}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground mt-1">{mission.client}</p>
      </CardHeader>

      <CardContent className="space-y-3">
        <p className="text-sm line-clamp-2">{mission.description}</p>

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>
              {format(mission.startDate, "d MMM yyyy", { locale: fr })} -{" "}
              {format(mission.endDate, "d MMM yyyy", { locale: fr })}
            </span>
          </div>

          {mission.address && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span className="line-clamp-1">{mission.address}</span>
            </div>
          )}

          <div className="flex items-center gap-2 text-muted-foreground">
            <Euro className="h-4 w-4" />
            <span>
              {mission.rate} {mission.currency} /{" "}
              {mission.rateType === "DAILY" ? "jour" : "heure"}
            </span>
          </div>

          <div className="flex items-center gap-2 text-muted-foreground">
            <Briefcase className="h-4 w-4" />
            <span>{mission.sessionsCount} session(s)</span>
          </div>
        </div>

        {mission.skills && mission.skills.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {mission.skills.slice(0, 3).map((skill) => (
              <Badge key={skill.id} variant="outline" className="text-xs">
                {skill.name}
              </Badge>
            ))}
            {mission.skills.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{mission.skills.length - 3}
              </Badge>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter>
        <Button
          asChild
          className="w-full"
          style={{ backgroundColor: "#4A6CF6" }}
        >
          <Link href={`/missions/${mission.id}`}>Voir les détails</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
