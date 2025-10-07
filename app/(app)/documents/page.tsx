import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { trainerNotionRepository } from "@/data/repositories/trainer.notion.repository";
import { documentNotionRepository } from "@/data/repositories/document.notion.repository";
import { AlertCircle, CheckCircle2, FileText, Info, Eye } from "lucide-react";
import { DocumentUploadDialog } from "@/components/documents/DocumentUploadDialog";

export default async function DocumentsPage() {
  // Récupérer l'utilisateur Clerk
  const clerkUser = await currentUser();
  if (!clerkUser) {
    redirect("/sign-in");
  }

  const email = clerkUser.emailAddresses[0]?.emailAddress;
  if (!email) {
    throw new Error("Email non trouvé");
  }

  // Récupérer le formateur depuis Notion
  const trainer = await trainerNotionRepository.findByEmail(email);
  if (!trainer) {
    return (
      <div className="container mx-auto py-12">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Profil formateur non trouvé</h1>
          <p className="text-muted-foreground">
            Votre email {email} n&apos;est pas enregistré comme formateur dans Notion.
          </p>
        </div>
      </div>
    );
  }

  // Récupérer les documents du formateur depuis Notion
  const documents = await documentNotionRepository.findByFormateur(trainer.id);
  const trainerDoc = documents[0] || null;

  // Définir les types de documents requis
  const requiredDocTypes = [
    { id: "cni", name: "CNI", required: true },
    { id: "rib", name: "RIB", required: true },
    { id: "cv", name: "CV", required: true },
    { id: "diplome", name: "Diplôme", required: true },
    { id: "attestation-insee", name: "Attestation INSEE", required: true },
    { id: "attestation-vigilance", name: "Attestation Vigilance", required: true },
    { id: "attestation-secu", name: "Attestation Sécu", required: true },
    { id: "b3", name: "B3", required: false },
    { id: "rc-pro", name: "RC PRO", required: false },
  ];

  // Calculer la conformité
  const documentStatus = requiredDocTypes.map((type) => {
    let fileCount = 0;
    let urls: string[] = [];
    if (trainerDoc) {
      if (type.id === "cni") {
        fileCount = trainerDoc.cniUrls.length;
        urls = trainerDoc.cniUrls;
      } else if (type.id === "rib") {
        fileCount = trainerDoc.ribUrls.length;
        urls = trainerDoc.ribUrls;
      } else if (type.id === "cv") {
        fileCount = trainerDoc.cvsUrls.length;
        urls = trainerDoc.cvsUrls;
      } else if (type.id === "diplome") {
        fileCount = trainerDoc.diplomeUrls.length;
        urls = trainerDoc.diplomeUrls;
      } else if (type.id === "attestation-insee") {
        fileCount = trainerDoc.attestationInseeUrls.length;
        urls = trainerDoc.attestationInseeUrls;
      } else if (type.id === "attestation-vigilance") {
        fileCount = trainerDoc.attestationVigilanceUrls.length;
        urls = trainerDoc.attestationVigilanceUrls;
      } else if (type.id === "attestation-secu") {
        fileCount = trainerDoc.attestationSecuUrls.length;
        urls = trainerDoc.attestationSecuUrls;
      } else if (type.id === "b3") {
        fileCount = trainerDoc.b3Urls.length;
        urls = trainerDoc.b3Urls;
      } else if (type.id === "rc-pro") {
        fileCount = trainerDoc.rcProUrls.length;
        urls = trainerDoc.rcProUrls;
      }
    }
    return { ...type, fileCount, hasFile: fileCount > 0, urls };
  });

  const requiredDocs = documentStatus.filter((d) => d.required);
  const optionalDocs = documentStatus.filter((d) => !d.required);
  const missingRequired = requiredDocs.filter((d) => !d.hasFile);
  const isCompliant = missingRequired.length === 0;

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
        <div
          className={`flex items-start gap-3 p-4 rounded-lg border ${
            isCompliant
              ? "border-emerald-500/20 bg-emerald-500/5"
              : "border-amber-500/20 bg-amber-500/5"
          }`}
        >
          {isCompliant ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
          )}
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">
              {isCompliant
                ? "Tous vos documents obligatoires sont présents"
                : "Action requise"}
            </p>
            {!isCompliant && (
              <p className="text-sm text-muted-foreground mt-1">
                {missingRequired.length} document
                {missingRequired.length > 1 ? "s" : ""} manquant
                {missingRequired.length > 1 ? "s" : ""}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">
              {requiredDocs.filter((d) => d.hasFile).length}/{requiredDocs.length}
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
            {requiredDocs.map((doc) => (
              <div
                key={doc.id}
                className="p-4 rounded-lg border border-border bg-card"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-medium text-foreground">{doc.name}</h3>
                    <p className="text-sm text-muted-foreground">Requis</p>
                  </div>
                  {doc.hasFile ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-amber-600" />
                  )}
                </div>
                <div className="text-sm mb-3">
                  {doc.hasFile ? (
                    <span className="text-emerald-600 font-medium">
                      {doc.fileCount} fichier{doc.fileCount > 1 ? "s" : ""} téléchargé
                      {doc.fileCount > 1 ? "s" : ""}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">Aucun fichier</span>
                  )}
                </div>

                {/* Liste des fichiers avec bouton visualisation */}
                {doc.urls.length > 0 && (
                  <div className="space-y-2 mb-3">
                    {doc.urls.map((url, index) => (
                      <a
                        key={index}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                        <span>
                          Visualiser le fichier {doc.urls.length > 1 ? `${index + 1}` : ""}
                        </span>
                      </a>
                    ))}
                  </div>
                )}

                <DocumentUploadDialog
                  documentType={doc.id}
                  documentName={doc.name}
                  trainerId={trainer.id}
                  trainerDocId={trainerDoc?.id || null}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Documents facultatifs */}
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold mb-1">Documents facultatifs</h2>
            <p className="text-sm text-muted-foreground">
              Documents complémentaires pour renforcer votre profil
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {optionalDocs.map((doc) => (
              <div
                key={doc.id}
                className="p-4 rounded-lg border border-border bg-card"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-medium text-foreground">{doc.name}</h3>
                    <p className="text-sm text-muted-foreground">Facultatif</p>
                  </div>
                  {doc.hasFile && (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  )}
                </div>
                <div className="text-sm mb-3">
                  {doc.hasFile ? (
                    <span className="text-emerald-600 font-medium">
                      {doc.fileCount} fichier{doc.fileCount > 1 ? "s" : ""} téléchargé
                      {doc.fileCount > 1 ? "s" : ""}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">Aucun fichier</span>
                  )}
                </div>

                {/* Liste des fichiers avec bouton visualisation */}
                {doc.urls.length > 0 && (
                  <div className="space-y-2 mb-3">
                    {doc.urls.map((url, index) => (
                      <a
                        key={index}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                        <span>
                          Visualiser le fichier {doc.urls.length > 1 ? `${index + 1}` : ""}
                        </span>
                      </a>
                    ))}
                  </div>
                )}

                <DocumentUploadDialog
                  documentType={doc.id}
                  documentName={doc.name}
                  trainerId={trainer.id}
                  trainerDocId={trainerDoc?.id || null}
                />
              </div>
            ))}
          </div>
        </div>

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
