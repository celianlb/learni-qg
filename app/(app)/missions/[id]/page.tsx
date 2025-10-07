import { notFound, redirect } from "next/navigation";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import type { Metadata } from "next";
import {
  Calendar,
  MapPin,
  Euro,
  Clock,
  User,
  CheckCircle2,
  Building2,
} from "lucide-react";
import { planningNotionRepository } from "@/data/repositories/planning.notion.repository";
import { applicationRepository } from "@/data/repositories/mission.repository";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@clerk/nextjs/server";
import { requireTrainerProfile } from "@/lib/auth";
import { ApplyToMissionButton } from "@/components/mission/ApplyToMissionButton";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const mission = await planningNotionRepository.findById(id);

  if (!mission) {
    return {
      title: "Mission non trouvée",
    };
  }

  return {
    title: `${mission.nom}`,
    description: `Formation ${mission.nom} - ${mission.status || "En ligne"}`,
  };
}

export default async function MissionDetailPage({ params }: Props) {
  const { id } = await params;
  const { trainer } = await requireTrainerProfile();

  // Récupérer la mission depuis Notion
  const mission = await planningNotionRepository.findById(id);

  if (!mission) {
    notFound();
  }

  // Vérifier si le formateur a déjà postulé
  const existingApplication = await applicationRepository.findByMissionAndTrainer(
    mission.id,
    trainer.id
  );
  const hasApplied = !!existingApplication;

  const getStatusBadge = () => {
    if (mission.status === "Présentiel") {
      return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">Présentiel</Badge>;
    }
    if (mission.status === "Distanciel") {
      return <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Distanciel</Badge>;
    }
    return <Badge variant="outline">{mission.status || "Non spécifié"}</Badge>;
  };

  return (
    <div className="container max-w-5xl py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {mission.nom}
            </h1>
            <div className="flex items-center gap-3 text-muted-foreground">
              {mission.niveau && (
                <>
                  <span className="flex items-center gap-1.5">
                    <User className="h-4 w-4" />
                    Niveau {mission.niveau}
                  </span>
                  <span className="text-border">•</span>
                </>
              )}
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {mission.status || "Sur site"}
              </span>
            </div>
          </div>
          {getStatusBadge()}
        </div>

        {/* Prix principal */}
        {(mission.tjmFormateur || mission.tauxHoraire) && (
          <div className="inline-flex items-baseline gap-2 bg-accent/10 px-4 py-2 rounded-lg">
            <Euro className="h-5 w-5 text-primary" />
            <span className="text-2xl font-bold text-primary">
              {mission.tjmFormateur || mission.tauxHoraire}€
            </span>
            <span className="text-muted-foreground">
              / {mission.tjmFormateur ? "jour" : "heure"}
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne principale */}
        <div className="lg:col-span-2 space-y-6">
          {/* Informations */}
          <Card>
            <CardHeader>
              <CardTitle>Détails de la formation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mission.horaire && (
                <div>
                  <p className="text-sm font-medium mb-1">Horaires</p>
                  <p className="text-muted-foreground">{mission.horaire}</p>
                </div>
              )}

              {mission.adresse && (
                <div>
                  <p className="text-sm font-medium mb-1">Adresse</p>
                  <p className="text-muted-foreground">{mission.adresse}</p>
                </div>
              )}

              {mission.commentaire && (
                <div>
                  <p className="text-sm font-medium mb-1">Commentaire</p>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {mission.commentaire}
                  </p>
                </div>
              )}

              {mission.numDevis && (
                <div>
                  <p className="text-sm font-medium mb-1">N° Devis</p>
                  <p className="text-muted-foreground">{mission.numDevis}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Documents */}
          {(mission.bonCommandeUrls.length > 0 ||
            mission.factureUrls.length > 0 ||
            mission.facturePrestationUrls.length > 0) && (
            <Card>
              <CardHeader>
                <CardTitle>Documents</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {mission.bonCommandeUrls.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Bons de commande</p>
                    <div className="space-y-1">
                      {mission.bonCommandeUrls.map((url, i) => (
                        <a
                          key={i}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary hover:underline block"
                        >
                          Document {i + 1}
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {mission.factureUrls.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Factures</p>
                    <div className="space-y-1">
                      {mission.factureUrls.map((url, i) => (
                        <a
                          key={i}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary hover:underline block"
                        >
                          Facture {i + 1}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Informations clés */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Informations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mission.date && (
                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Date</p>
                    <p className="text-sm text-muted-foreground">
                      {format(mission.date, "d MMMM yyyy", { locale: fr })}
                    </p>
                  </div>
                </div>
              )}

              {(mission.ecoleNom || mission.ecoleId) && (
                <div className="flex items-start gap-3">
                  <Building2 className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">École</p>
                    <p className="text-sm text-muted-foreground">
                      {mission.ecoleNom || `École (ID: ${mission.ecoleId?.substring(0, 8)}...)`}
                    </p>
                  </div>
                </div>
              )}

              {mission.adresse && (
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Adresse</p>
                    <p className="text-sm text-muted-foreground">
                      {mission.adresse}
                    </p>
                  </div>
                </div>
              )}

              {mission.bdcSignature && (
                <div className="flex items-start gap-3">
                  <Building2 className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">BDC</p>
                    <p className="text-sm text-muted-foreground">
                      {mission.bdcSignature}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Statut de candidature */}
          {hasApplied && existingApplication ? (
            <Card className="border-l-4 border-l-primary">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5" />
                  Votre candidature
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Badge
                  variant={
                    existingApplication.status === "ACCEPTED" ? "default" :
                    existingApplication.status === "REJECTED" ? "destructive" :
                    "outline"
                  }
                >
                  {existingApplication.status === "PENDING" && "En attente"}
                  {existingApplication.status === "ACCEPTED" && "Acceptée"}
                  {existingApplication.status === "REJECTED" && "Rejetée"}
                  {existingApplication.status === "SHORTLISTED" && "Présélectionnée"}
                  {existingApplication.status === "WITHDRAWN" && "Retirée"}
                </Badge>
                <p className="text-sm text-muted-foreground mt-2">
                  Postulée le {format(existingApplication.createdAt, "d MMMM yyyy", { locale: fr })}
                </p>
                {existingApplication.rejectionNote && (
                  <div className="mt-3 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <p className="text-sm font-medium text-destructive mb-1">Motif du rejet</p>
                    <p className="text-sm text-muted-foreground">{existingApplication.rejectionNote}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="pt-6">
                <ApplyToMissionButton missionId={mission.id} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
