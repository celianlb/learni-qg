"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2, Send } from "lucide-react";
import { applyToMission } from "@/app/actions/application.actions";

type Props = {
  missionId: string;
  canApply?: boolean;
  reason?: string;
};

export function ApplyToMissionButton({ missionId, canApply = true, reason }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [coverNote, setCoverNote] = useState("");
  const [expectedRate, setExpectedRate] = useState<number | "">("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await applyToMission({
        missionId,
        coverNote: coverNote.trim() || undefined,
        expectedRate: expectedRate ? Number(expectedRate) : undefined,
      });

      if (result.success) {
        setOpen(false);
        router.refresh();
      } else {
        setError(result.error || "Une erreur est survenue");
      }
    } catch (err) {
      setError("Une erreur inattendue est survenue");
    } finally {
      setLoading(false);
    }
  };

  if (!canApply) {
    return (
      <Button disabled className="w-full" variant="outline">
        {reason === "ALREADY_APPLIED" && "Déjà postulé"}
        {reason === "DOCS_MISSING" && "Documents manquants"}
        {reason === "MISSION_NOT_PUBLISHED" && "Mission non disponible"}
        {!reason && "Candidature impossible"}
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full bg-primary hover:bg-primary/90">
          <Send className="h-4 w-4 mr-2" />
          Postuler à cette mission
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Postuler à cette mission</DialogTitle>
            <DialogDescription>
              Remplissez les informations ci-dessous pour soumettre votre candidature.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Taux journalier souhaité */}
            <div className="space-y-2">
              <Label htmlFor="expectedRate">
                Taux journalier souhaité (optionnel)
              </Label>
              <div className="relative">
                <Input
                  id="expectedRate"
                  type="number"
                  placeholder="Ex: 500"
                  value={expectedRate}
                  onChange={(e) =>
                    setExpectedRate(e.target.value ? Number(e.target.value) : "")
                  }
                  min={0}
                  step={10}
                  className="pr-8"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                  €
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Laissez vide pour accepter le taux proposé
              </p>
            </div>

            {/* Note de motivation */}
            <div className="space-y-2">
              <Label htmlFor="coverNote">
                Message de motivation (optionnel)
              </Label>
              <Textarea
                id="coverNote"
                placeholder="Expliquez pourquoi vous êtes le candidat idéal pour cette mission..."
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                rows={5}
                maxLength={1000}
              />
              <p className="text-xs text-muted-foreground text-right">
                {coverNote.length}/1000
              </p>
            </div>

            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={loading} className="bg-primary hover:bg-primary/90">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Envoi en cours...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Envoyer ma candidature
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
