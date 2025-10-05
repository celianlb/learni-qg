import { requireTrainerProfile } from "@/lib/auth";
import { documentTypeRepository, trainerDocumentRepository } from "@/data/repositories/document.repository";
import { isTrainerCompliant } from "@/domain/documents/use-cases";
import { DocumentCard } from "@/components/documents/DocumentCard";
import { AlertCircle, CheckCircle2, FileText, Info } from "lucide-react";

export default async function DocumentsPage() {
  const { trainer } = await requireTrainerProfile();

  // Récupérer les types de documents et les documents du formateur
  const [documentTypes, trainerDocuments] = await Promise.all([
    documentTypeRepository.listAll(),
    trainerDocumentRepository.listByTrainer(trainer.id),
  ]);

  // Vérifier la conformité
  const requiredTypes = documentTypes.filter((t) => t.required);
  const compliance = isTrainerCompliant({
    requiredDocTypes: requiredTypes,
    trainerDocuments,
  });

  // Grouper les documents par type
  const documentsByType = new Map(
    documentTypes.map((type) => [
      type.id,
      {
        type,
        document: trainerDocuments.find((d) => d.typeId === type.id),
      },
    ])
  );

  // Séparer documents obligatoires et facultatifs
  const requiredDocs = Array.from(documentsByType.values()).filter((d) => d.type.required);
  const optionalDocs = Array.from(documentsByType.values()).filter((d) => !d.type.required);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12 max-w-6xl space-y-10">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-semibold text-foreground">
            Documents administratifs
          </h1>
          <p className="text-muted-foreground mt-2">
            Gérez vos justificatifs pour valider vos missions
          </p>
        </div>

        {/* Statut de conformité */}
        <div className={`flex items-start gap-3 p-4 rounded-lg border ${
          compliance.isCompliant
            ? "border-emerald-500/20 bg-emerald-500/5"
            : "border-amber-500/20 bg-amber-500/5"
        }`}>
          {compliance.isCompliant ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
          )}
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">
              {compliance.isCompliant
                ? "Tous vos documents sont à jour"
                : "Action requise"}
            </p>
            {!compliance.isCompliant && (
              <p className="text-sm text-muted-foreground mt-1">
                {compliance.missingDocs.length > 0 &&
                  `${compliance.missingDocs.length} document${compliance.missingDocs.length > 1 ? "s" : ""} manquant${compliance.missingDocs.length > 1 ? "s" : ""}`}
                {compliance.missingDocs.length > 0 && compliance.expiredDocs.length > 0 && " • "}
                {compliance.expiredDocs.length > 0 &&
                  `${compliance.expiredDocs.length} document${compliance.expiredDocs.length > 1 ? "s" : ""} expiré${compliance.expiredDocs.length > 1 ? "s" : ""}`}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">
              {trainerDocuments.filter((d) => d.status === "APPROVED").length}/{requiredTypes.length}
            </span>
          </div>
        </div>

        {/* Documents obligatoires */}
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold mb-1">Documents obligatoires</h2>
            <p className="text-sm text-muted-foreground">
              Ces documents sont requis pour postuler aux missions
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {requiredDocs.map(({ type, document }) => (
              <DocumentCard
                key={type.id}
                documentType={type}
                document={document}
                trainerId={trainer.id}
              />
            ))}
          </div>
        </div>

        {/* Documents facultatifs */}
        {optionalDocs.length > 0 && (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold mb-1">Documents facultatifs</h2>
              <p className="text-sm text-muted-foreground">
                Documents complémentaires pour renforcer votre profil
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {optionalDocs.map(({ type, document }) => (
                <DocumentCard
                  key={type.id}
                  documentType={type}
                  document={document}
                  trainerId={trainer.id}
                />
              ))}
            </div>
          </div>
        )}

        {/* Info */}
        <div className="flex items-start gap-3 p-4 rounded-lg border border-border bg-muted/30">
          <Info className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
          <div className="text-sm text-muted-foreground space-y-1">
            <p>
              <span className="font-medium text-foreground">Formats acceptés :</span> PDF, JPG, PNG (max 10 Mo)
            </p>
            <p>
              <span className="font-medium text-foreground">Validation :</span> Vos documents seront vérifiés sous 48h
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
