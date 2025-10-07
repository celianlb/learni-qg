"use client";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PlanningNotion } from "@/data/repositories/planning.notion.repository";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { ArrowUpDown, Calendar as CalendarIcon, X } from "lucide-react";
import { useState } from "react";

type Props = {
  missions: PlanningNotion[];
  onFilteredChange: (filtered: PlanningNotion[]) => void;
};

type SortType = "date-asc" | "date-desc" | "name-asc" | "name-desc";

export function MissionFilters({ missions, onFilteredChange }: Props) {
  const [sortType, setSortType] = useState<SortType>("date-asc");
  const [dateFrom, setDateFrom] = useState<Date | undefined>();
  const [dateTo, setDateTo] = useState<Date | undefined>();

  const applyFilters = (
    newSortType?: SortType,
    newDateFrom?: Date | undefined,
    newDateTo?: Date | undefined
  ) => {
    const currentSortType = newSortType ?? sortType;
    const currentDateFrom = newDateFrom !== undefined ? newDateFrom : dateFrom;
    const currentDateTo = newDateTo !== undefined ? newDateTo : dateTo;

    let filtered = [...missions];

    // Filtrer par période
    if (currentDateFrom) {
      const fromDate = new Date(currentDateFrom);
      fromDate.setHours(0, 0, 0, 0);
      filtered = filtered.filter((m) => m.date && m.date >= fromDate);
    }

    if (currentDateTo) {
      const toDate = new Date(currentDateTo);
      toDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter((m) => m.date && m.date <= toDate);
    }

    // Trier
    filtered.sort((a, b) => {
      switch (currentSortType) {
        case "date-asc":
          return (a.date?.getTime() || 0) - (b.date?.getTime() || 0);
        case "date-desc":
          return (b.date?.getTime() || 0) - (a.date?.getTime() || 0);
        case "name-asc":
          return a.nom.localeCompare(b.nom);
        case "name-desc":
          return b.nom.localeCompare(a.nom);
        default:
          return 0;
      }
    });

    onFilteredChange(filtered);
  };

  const handleSortChange = (newSortType: SortType) => {
    setSortType(newSortType);
    applyFilters(newSortType);
  };

  const handleDateFromChange = (date: Date | undefined) => {
    setDateFrom(date);
    applyFilters(undefined, date);
  };

  const handleDateToChange = (date: Date | undefined) => {
    setDateTo(date);
    applyFilters(undefined, undefined, date);
  };

  const resetFilters = () => {
    setDateFrom(undefined);
    setDateTo(undefined);
    setSortType("date-asc");
    // Appliquer directement avec les valeurs réinitialisées
    onFilteredChange([...missions].sort((a, b) => (a.date?.getTime() || 0) - (b.date?.getTime() || 0)));
  };

  return (
    <Card className="mb-6 p-6">
      <div className="flex flex-wrap items-end gap-4">
        {/* Période */}
        <div className="flex-1 min-w-[250px]">
          <Label className="text-sm font-medium mb-2 block">Période</Label>
          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "flex-1 justify-start text-left font-normal hover:text-white cursor-pointer"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateFrom ? format(dateFrom, "PPP", { locale: fr }) : "Du"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dateFrom}
                  onSelect={handleDateFromChange}
                  initialFocus
                  locale={fr}
                />
              </PopoverContent>
            </Popover>
            <span className="text-muted-foreground">→</span>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "flex-1 justify-start text-left font-normal hover:text-white cursor-pointer"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateTo ? format(dateTo, "PPP", { locale: fr }) : "Au"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dateTo}
                  onSelect={handleDateToChange}
                  initialFocus
                  locale={fr}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {/* Tri */}
        <div className="flex-1 min-w-[200px]">
          <Label className="text-sm font-medium mb-2 block ">Trier par</Label>
          <Select value={sortType} onValueChange={handleSortChange}>
            <SelectTrigger className="w-full cursor-pointer">
              <div className="flex items-center gap-2">
                <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date-asc" className="cursor-pointer">
                Date (plus proche)
              </SelectItem>
              <SelectItem value="date-desc" className="cursor-pointer">
                Date (plus lointaine)
              </SelectItem>
              <SelectItem value="name-asc" className="cursor-pointer">
                Nom (A → Z)
              </SelectItem>
              <SelectItem value="name-desc" className="cursor-pointer">
                Nom (Z → A)
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Bouton reset */}
        {(dateFrom || dateTo || sortType !== "date-asc") && (
          <Button variant="outline" onClick={resetFilters} className="gap-2">
            <X className="h-4 w-4" />
            Réinitialiser
          </Button>
        )}
      </div>
    </Card>
  );
}
