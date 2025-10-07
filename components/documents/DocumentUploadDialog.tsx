"use client";

import { useState } from "react";
import { Upload, X, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

type Props = {
  documentType: string;
  documentName: string;
  trainerId: string;
  trainerDocId: string | null;
};

export function DocumentUploadDialog({
  documentType,
  documentName,
  trainerDocId,
}: Props) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Vérifier la taille (max 10 Mo)
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError("Le fichier ne doit pas dépasser 10 Mo");
        return;
      }

      // Vérifier le type
      const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/jpg",
      ];
      if (!allowedTypes.includes(selectedFile.type)) {
        setError("Format non autorisé. Utilisez PDF, JPG ou PNG");
        return;
      }

      setFile(selectedFile);
      setError(null);
    }
  };

  const handleFileUpload = async () => {
    if (!file) {
      setError("Veuillez sélectionner un fichier");
      return;
    }

    if (!trainerDocId) {
      setError("Aucun document Notion trouvé. Contactez l'administrateur.");
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      // Créer un FormData pour l'upload
      const formData = new FormData();
      formData.append("file", file);
      formData.append("documentType", documentType);

      const response = await fetch("/api/documents/upload-to-supabase", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erreur lors de l'upload");
      }

      // Fermer le dialog et rafraîchir
      setIsOpen(false);
      setFile(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
      >
        <Upload className="h-4 w-4" />
        Uploader
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">
                Upload {documentName}
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Upload fichier vers Supabase */}
              <div className="p-4 border-2 border-dashed border-border rounded-lg text-center hover:border-primary transition-colors cursor-pointer">
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  className="hidden"
                  id={`file-upload-${documentType}`}
                />
                <label
                  htmlFor={`file-upload-${documentType}`}
                  className="cursor-pointer"
                >
                  <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  {file ? (
                    <p className="text-sm text-foreground font-medium">
                      {file.name}
                    </p>
                  ) : (
                    <>
                      <p className="text-sm text-muted-foreground">
                        Cliquez pour sélectionner un fichier
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        PDF, JPG, PNG (max 10 Mo)
                      </p>
                    </>
                  )}
                </label>
              </div>

              {error && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
                  {error}
                </div>
              )}

              <button
                onClick={handleFileUpload}
                disabled={isUploading || !file}
                className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Upload en cours...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    Uploader vers Supabase et Notion
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
