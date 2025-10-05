"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Upload, CheckCircle, AlertCircle, Clock, FileText, Calendar as CalendarIcon, Eye, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { uploadDocument } from "@/app/actions/document.actions";
import { useRouter } from "next/navigation";

type DocumentType = {
  id: string;
  code: string;
  displayName: string;
  validityDays: number | null;
  required: boolean;
};

type TrainerDocument = {
  id: string;
  typeId: string;
  fileUrl: string;
  issuedAt: Date | null;
  expiresAt: Date | null;
  status: string;
  reviewNotes: string | null;
  createdAt: Date;
  updatedAt: Date;
};

type Props = {
  documentType: DocumentType;
  document: TrainerDocument | undefined;
  trainerId: string;
};

export function DocumentCard({ documentType, document, trainerId }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [issuedAt, setIssuedAt] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getStatusInfo = () => {
    if (!document) {
      return {
        icon: Upload,
        label: "À télécharger",
        variant: "outline" as const,
        color: "text-muted-foreground",
      };
    }

    if (document.status === "APPROVED") {
      const isExpired = document.expiresAt && new Date(document.expiresAt) < new Date();
      if (isExpired) {
        return {
          icon: AlertCircle,
          label: "Expiré",
          variant: "destructive" as const,
          color: "text-destructive",
        };
      }
      return {
        icon: CheckCircle,
        label: "Validé",
        variant: "default" as const,
        color: "text-emerald-600",
      };
    }

    if (document.status === "PENDING") {
      return {
        icon: Clock,
        label: "En attente",
        variant: "secondary" as const,
        color: "text-amber-600",
      };
    }

    if (document.status === "REJECTED") {
      return {
        icon: AlertCircle,
        label: "Refusé",
        variant: "destructive" as const,
        color: "text-destructive",
      };
    }

    return {
      icon: FileText,
      label: "À revoir",
      variant: "outline" as const,
      color: "text-muted-foreground",
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("typeId", documentType.id);
      if (issuedAt) {
        formData.append("issuedAt", issuedAt);
      }

      const result = await uploadDocument(formData);

      if (result.success) {
        setOpen(false);
        setFile(null);
        setIssuedAt("");
        router.refresh();
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError("Une erreur inattendue s'est produite");
    } finally {
      setUploading(false);
    }
  };

  const statusInfo = getStatusInfo();
  const StatusIcon = statusInfo.icon;

  const needsIssuedDate = documentType.validityDays !== null;
  const isExpiringSoon =
    document?.expiresAt &&
    new Date(document.expiresAt) > new Date() &&
    new Date(document.expiresAt) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  return (
    <div className="relative p-5 rounded-lg border border-border bg-card hover:border-primary/40 transition-colors">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-foreground">{documentType.displayName}</h3>
            {documentType.required && (
              <Badge variant="outline" className="text-xs">Obligatoire</Badge>
            )}
          </div>
        </div>
        <StatusIcon className={`h-5 w-5 ${statusInfo.color} flex-shrink-0`} />
      </div>

      {/* Document info */}
      {document ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Statut</span>
            <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
          </div>

          {document.issuedAt && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Date d'émission</span>
              <span className="font-medium">
                {format(new Date(document.issuedAt), "dd MMM yyyy", { locale: fr })}
              </span>
            </div>
          )}

          {document.expiresAt && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Date d'expiration</span>
              <div className="flex items-center gap-2">
                <span className={`font-medium ${isExpiringSoon ? "text-amber-600" : ""}`}>
                  {format(new Date(document.expiresAt), "dd MMM yyyy", { locale: fr })}
                </span>
                {isExpiringSoon && (
                  <Badge variant="outline" className="text-xs text-amber-600 border-amber-600">
                    Bientôt expiré
                  </Badge>
                )}
              </div>
            </div>
          )}

          {document.reviewNotes && (
            <div className="p-3 rounded-md bg-muted/50 text-xs text-muted-foreground">
              <p className="font-medium text-foreground mb-1">Note de l'administrateur :</p>
              <p>{document.reviewNotes}</p>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <Button asChild variant="outline" size="sm" className="flex-1">
              <a href={document.fileUrl} target="_blank" rel="noopener noreferrer">
                <Eye className="h-4 w-4 mr-2" />
                Voir
              </a>
            </Button>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="flex-1">
                  <Upload className="h-4 w-4 mr-2" />
                  Remplacer
                </Button>
              </DialogTrigger>
              <UploadDialog
                documentType={documentType}
                needsIssuedDate={needsIssuedDate}
                file={file}
                setFile={setFile}
                issuedAt={issuedAt}
                setIssuedAt={setIssuedAt}
                uploading={uploading}
                error={error}
                handleSubmit={handleSubmit}
              />
            </Dialog>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {documentType.validityDays
              ? `Document valable ${documentType.validityDays} jours`
              : "Aucune durée de validité"}
          </p>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="w-full bg-primary hover:bg-primary/90">
                <Upload className="h-4 w-4 mr-2" />
                Télécharger
              </Button>
            </DialogTrigger>
            <UploadDialog
              documentType={documentType}
              needsIssuedDate={needsIssuedDate}
              file={file}
              setFile={setFile}
              issuedAt={issuedAt}
              setIssuedAt={setIssuedAt}
              uploading={uploading}
              error={error}
              handleSubmit={handleSubmit}
            />
          </Dialog>
        </div>
      )}
    </div>
  );
}

function UploadDialog({
  documentType,
  needsIssuedDate,
  file,
  setFile,
  issuedAt,
  setIssuedAt,
  uploading,
  error,
  handleSubmit,
}: {
  documentType: DocumentType;
  needsIssuedDate: boolean;
  file: File | null;
  setFile: (file: File | null) => void;
  issuedAt: string;
  setIssuedAt: (date: string) => void;
  uploading: boolean;
  error: string | null;
  handleSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Télécharger {documentType.displayName}</DialogTitle>
        <DialogDescription>
          Sélectionnez le fichier à télécharger
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="file">
            Fichier {documentType.required && <span className="text-destructive">*</span>}
          </Label>
          <Input
            id="file"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            required
          />
          <p className="text-xs text-muted-foreground">
            PDF, JPG ou PNG • Maximum 10 Mo
          </p>
        </div>

        {needsIssuedDate && (
          <div className="space-y-2">
            <Label htmlFor="issuedAt">
              Date d'émission {documentType.required && <span className="text-destructive">*</span>}
            </Label>
            <Input
              id="issuedAt"
              type="date"
              value={issuedAt}
              onChange={(e) => setIssuedAt(e.target.value)}
              max={new Date().toISOString().split("T")[0]}
              required={documentType.required}
            />
            {documentType.validityDays && (
              <p className="text-xs text-muted-foreground">
                Ce document est valable {documentType.validityDays} jours
              </p>
            )}
          </div>
        )}

        {error && (
          <div className="p-3 rounded-lg border border-destructive/20 bg-destructive/5">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        <div className="flex gap-2">
          <Button type="submit" disabled={!file || uploading} className="flex-1 bg-primary hover:bg-primary/90">
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Téléchargement...
              </>
            ) : (
              "Télécharger"
            )}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}
