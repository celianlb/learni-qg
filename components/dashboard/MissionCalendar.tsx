"use client";

import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format, isSameDay } from "date-fns";
import { fr } from "date-fns/locale";
import { Calendar as CalendarIcon, MapPin } from "lucide-react";
import Link from "next/link";

type MissionDate = {
  id: string;
  nom: string;
  ecoleNom: string | null;
  date: Date;
  horaire: string | null;
  adresse: string | null;
  status: string | null;
};

type Props = {
  missions: MissionDate[];
};

export function MissionCalendar({ missions }: Props) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  // Récupérer les dates qui ont des missions
  const missionDates = missions.map((m) => m.date);

  // Récupérer les missions du jour sélectionné
  const selectedMissions = selectedDate
    ? missions.filter((m) => isSameDay(m.date, selectedDate))
    : [];

  // Fonction pour personnaliser l'affichage des jours avec missions
  const modifiers = {
    hasMission: missionDates,
  };

  const modifiersStyles = {
    hasMission: {
      fontWeight: "bold",
      textDecoration: "underline",
      color: "hsl(var(--primary))",
    },
  };

  return (
    <Card className="col-span-full lg:col-span-1">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarIcon className="h-5 w-5" />
          Calendrier des missions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={setSelectedDate}
          locale={fr}
          modifiers={modifiers}
          modifiersStyles={modifiersStyles}
          className="rounded-md border"
        />

        {selectedDate && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">
                {format(selectedDate, "EEEE d MMMM yyyy", { locale: fr })}
              </p>
              {selectedMissions.length > 0 && (
                <Badge variant="secondary">{selectedMissions.length}</Badge>
              )}
            </div>

            {selectedMissions.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                Aucune mission ce jour
              </p>
            ) : (
              <div className="space-y-2">
                {selectedMissions.map((mission) => (
                  <Link
                    key={mission.id}
                    href={`/missions/${mission.id}`}
                    className="block p-3 rounded-lg border border-border bg-card hover:border-primary/40 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">
                            {mission.nom}
                          </p>
                          {mission.ecoleNom && (
                            <p className="text-xs text-muted-foreground truncate">
                              {mission.ecoleNom}
                            </p>
                          )}
                        </div>
                        {mission.status && (
                          <Badge variant="outline" className="text-xs flex-shrink-0">
                            {mission.status}
                          </Badge>
                        )}
                      </div>

                      {mission.horaire && (
                        <p className="text-xs text-muted-foreground">
                          {mission.horaire}
                        </p>
                      )}

                      {mission.adresse && (
                        <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3 mt-0.5 flex-shrink-0" />
                          <span className="truncate">{mission.adresse}</span>
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
