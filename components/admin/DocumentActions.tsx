"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { CheckCircle, XCircle } from "lucide-react";
import { approveDocument, rejectDocument } from "@/app/actions/document.actions";

type Props = {
  documentId: string;
};

export function DocumentActions({ documentId }: Props) {
  const router = useRouter();
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  const handleApprove = async () => {
    setIsApproving(true);
    try {
      const result = await approveDocument({ documentId });
      if (result.success) {
        router.push("/admin/documents");
        router.refresh();
      } else {
        alert(result.error || "Erreur lors de la validation");
      }
    } catch (error) {
      alert("Erreur lors de la validation");
    } finally {
      setIsApproving(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      alert("Veuillez indiquer un motif de rejet");
      return;
    }

    setIsRejecting(true);
    try {
      const result = await rejectDocument({ documentId, reason: rejectionReason });
      if (result.success) {
        router.push("/admin/documents");
        router.refresh();
      } else {
        alert(result.error || "Erreur lors du rejet");
      }
    } catch (error) {
      alert("Erreur lors du rejet");
    } finally {
      setIsRejecting(false);
      setShowRejectDialog(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            onClick={handleApprove}
            disabled={isApproving}
            className="w-full"
            variant="default"
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            {isApproving ? "Validation..." : "Valider le document"}
          </Button>

          <Button
            onClick={() => setShowRejectDialog(true)}
            disabled={isRejecting}
            className="w-full"
            variant="destructive"
          >
            <XCircle className="h-4 w-4 mr-2" />
            Rejeter le document
          </Button>
        </CardContent>
      </Card>

      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rejeter le document</DialogTitle>
            <DialogDescription>
              Veuillez indiquer la raison du rejet. Le formateur recevra cette information.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="reason">Motif du rejet *</Label>
            <Textarea
              id="reason"
              placeholder="Ex: Le document est illisible, incomplet, expiré..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows={4}
            />
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRejectDialog(false)}
              disabled={isRejecting}
            >
              Annuler
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={isRejecting || !rejectionReason.trim()}
            >
              {isRejecting ? "Rejet en cours..." : "Confirmer le rejet"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
