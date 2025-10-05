import { requireTrainerProfile } from "@/lib/auth";
import { documentTypeRepository, trainerDocumentRepository } from "@/data/repositories/document.repository";
import { DocumentsList } from "@/components/documents/DocumentsList";
import { UploadDocumentForm } from "@/components/documents/UploadDocumentForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isTrainerCompliant } from "@/domain/documents/use-cases";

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

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Documents administratifs</h1>
        <p className="text-muted-foreground mt-2">
          Gérez vos documents obligatoires et facultatifs
        </p>
      </div>

      {/* Statut de conformité */}
      <Card className={compliance.isCompliant ? "border-green-500" : "border-orange-500"}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {compliance.isCompliant ? (
              <>
                <span className="text-green-600">✓</span> Conformité documentaire
              </>
            ) : (
              <>
                <span className="text-orange-600">⚠</span> Documents manquants ou expirés
              </>
            )}
          </CardTitle>
          <CardDescription>
            {compliance.isCompliant
              ? "Tous vos documents requis sont valides"
              : "Certains documents requis sont manquants ou ont expiré"}
          </CardDescription>
        </CardHeader>
        {!compliance.isCompliant && (
          <CardContent>
            {compliance.missingDocs.length > 0 && (
              <div className="mb-2">
                <p className="text-sm font-medium">Documents manquants :</p>
                <ul className="list-disc list-inside text-sm text-muted-foreground">
                  {compliance.missingDocs.map((code) => (
                    <li key={code}>{code}</li>
                  ))}
                </ul>
              </div>
            )}
            {compliance.expiredDocs.length > 0 && (
              <div>
                <p className="text-sm font-medium">Documents expirés :</p>
                <ul className="list-disc list-inside text-sm text-muted-foreground">
                  {compliance.expiredDocs.map((code) => (
                    <li key={code}>{code}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* Formulaire d'upload */}
      <Card>
        <CardHeader>
          <CardTitle>Ajouter un document</CardTitle>
          <CardDescription>
            Téléchargez vos documents administratifs (PDF, JPG, PNG)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UploadDocumentForm documentTypes={documentTypes} trainerId={trainer.id} />
        </CardContent>
      </Card>

      {/* Liste des documents */}
      <DocumentsList documents={trainerDocuments} />
    </div>
  );
}
