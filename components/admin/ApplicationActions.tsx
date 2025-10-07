"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { acceptApplication, rejectApplication } from "@/app/actions/admin.actions";

type Props = {
  applicationId: string;
  trainerId: string;
  trainerName: string;
  trainerEmail: string;
  missionTitle: string;
};

export function ApplicationActions({
  applicationId,
  trainerId,
  trainerName,
  trainerEmail,
  missionTitle,
}: Props) {
  const router = useRouter();
  const [acceptDialogOpen, setAcceptDialogOpen] = useState(false);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectionNote, setRejectionNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAccept = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await acceptApplication(applicationId);

      if (result.success) {
        setAcceptDialogOpen(false);
        router.push("/admin/candidatures");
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

  const handleReject = async () => {
    if (!rejectionNote.trim()) {
      setError("Veuillez indiquer un motif de rejet");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await rejectApplication({
        applicationId,
        rejectionNote: rejectionNote.trim(),
      });

      if (result.success) {
        setRejectDialogOpen(false);
        router.push("/admin/candidatures");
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

  return (
    <>
      <Card>
        <CardContent className="pt-6 space-y-3">
          <Button
            onClick={() => setAcceptDialogOpen(true)}
            className="w-full bg-green-600 hover:bg-green-700"
            size="lg"
          >
            <CheckCircle2 className="h-5 w-5 mr-2" />
            Accepter la candidature
          </Button>

          <Button
            onClick={() => setRejectDialogOpen(true)}
            variant="destructive"
            className="w-full"
            size="lg"
          >
            <XCircle className="h-5 w-5 mr-2" />
            Rejeter la candidature
          </Button>
        </CardContent>
      </Card>

      {/* Dialog Acceptation */}
      <Dialog open={acceptDialogOpen} onOpenChange={setAcceptDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Accepter la candidature</DialogTitle>
            <DialogDescription>
              Confirmez-vous l'acceptation de cette candidature ?
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm">
                <strong>{trainerName}</strong> sera notifié par email de
                l'acceptation de sa candidature pour la mission{" "}
                <strong>{missionTitle}</strong>.
              </p>
            </div>

            {error && (
              <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setAcceptDialogOpen(false)}
              disabled={loading}
            >
              Annuler
            </Button>
            <Button
              onClick={handleAccept}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Acceptation...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Confirmer l'acceptation
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Rejet */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Rejeter la candidature</DialogTitle>
            <DialogDescription>
              Indiquez le motif du rejet qui sera communiqué au formateur.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="rejectionNote">
                Motif du rejet <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="rejectionNote"
                placeholder="Expliquez les raisons du rejet de manière constructive..."
                value={rejectionNote}
                onChange={(e) => setRejectionNote(e.target.value)}
                rows={5}
                maxLength={500}
                required
              />
              <p className="text-xs text-muted-foreground text-right">
                {rejectionNote.length}/500
              </p>
            </div>

            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm text-amber-900">
                ⚠️ <strong>{trainerName}</strong> recevra un email avec le motif
                du rejet. Soyez professionnel et constructif.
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
              variant="outline"
              onClick={() => {
                setRejectDialogOpen(false);
                setRejectionNote("");
                setError(null);
              }}
              disabled={loading}
            >
              Annuler
            </Button>
            <Button
              onClick={handleReject}
              disabled={loading || !rejectionNote.trim()}
              variant="destructive"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Rejet...
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 mr-2" />
                  Confirmer le rejet
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
