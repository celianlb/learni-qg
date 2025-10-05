"use client";

import { useState } from "react";
import { DocumentType } from "@/domain/documents/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

type Props = {
  documentTypes: DocumentType[];
  trainerId: string;
};

export function UploadDocumentForm({ documentTypes }: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedType, setSelectedType] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [issuedAt, setIssuedAt] = useState<string>("");
  const [error, setError] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!selectedType || !file) {
      setError("Veuillez sélectionner un type de document et un fichier");
      return;
    }

    setIsLoading(true);

    try {
      // TODO: Implémenter l'upload via Server Action
      // Pour l'instant, simulons un délai
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Rafraîchir la page pour afficher le nouveau document
      router.refresh();

      // Réinitialiser le formulaire
      setSelectedType("");
      setFile(null);
      setIssuedAt("");

      alert("Document téléchargé avec succès !");
    } catch (err) {
      setError("Erreur lors du téléchargement. Veuillez réessayer.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="documentType">Type de document *</Label>
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger id="documentType">
            <SelectValue placeholder="Sélectionnez un type" />
          </SelectTrigger>
          <SelectContent>
            {documentTypes.map((type) => (
              <SelectItem key={type.id} value={type.id}>
                {type.displayName} ({type.code})
                {type.required && " *"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="file">Fichier (PDF, JPG, PNG) *</Label>
        <Input
          id="file"
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          disabled={isLoading}
        />
        {file && (
          <p className="text-sm text-muted-foreground">
            Fichier sélectionné : {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="issuedAt">Date d&apos;émission (optionnel)</Label>
        <Input
          id="issuedAt"
          type="date"
          value={issuedAt}
          onChange={(e) => setIssuedAt(e.target.value)}
          disabled={isLoading}
        />
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-600">
          {error}
        </div>
      )}

      <Button
        type="submit"
        disabled={isLoading || !selectedType || !file}
        className="w-full"
        style={{ backgroundColor: "#4A6CF6" }}
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Téléchargement...
          </>
        ) : (
          <>
            <Upload className="mr-2 h-4 w-4" />
            Télécharger le document
          </>
        )}
      </Button>

      <p className="text-xs text-muted-foreground">
        * Champs obligatoires. Taille maximale : 10 MB
      </p>
    </form>
  );
}
