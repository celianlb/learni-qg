import { requireStaff } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText, User, Calendar, Download } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { notFound } from "next/navigation";
import { DocumentActions } from "@/components/admin/DocumentActions";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function AdminDocumentDetailPage({ params }: Props) {
  await requireStaff();
  const { id } = await params;

  const document = await prisma.trainerDocument.findUnique({
    where: { id },
    include: {
      type: true,
      trainer: {
        include: {
          user: { select: { email: true } },
        },
      },
    },
  });

  if (!document) {
    notFound();
  }

  return (
    <div className="container mx-auto py-6 space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/admin/documents">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Examen du document</h1>
          <p className="text-muted-foreground">
            Validez ou rejetez ce document
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informations du document */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                {document.type.displayName}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Statut actuel</p>
                {document.status === "PENDING" && (
                  <Badge variant="outline">En attente de validation</Badge>
                )}
                {document.status === "APPROVED" && (
                  <Badge variant="default">Validé</Badge>
                )}
                {document.status === "REJECTED" && (
                  <Badge variant="destructive">Rejeté</Badge>
                )}
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2">Fichier</p>
                <Button asChild variant="outline" className="w-full">
                  <a
                    href={document.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Télécharger / Voir le document
                  </a>
                </Button>
              </div>

              {document.expiresAt && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Date d&apos;expiration</p>
                  <p className="text-sm">
                    {format(document.expiresAt, "d MMMM yyyy", { locale: fr })}
                  </p>
                </div>
              )}

              <div>
                <p className="text-sm text-muted-foreground mb-2">Date d&apos;envoi</p>
                <p className="text-sm">
                  {format(document.uploadedAt, "d MMMM yyyy à HH:mm", { locale: fr })}
                </p>
              </div>

              {document.rejectionReason && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Motif du rejet</p>
                  <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <p className="text-sm">{document.rejectionReason}</p>
                  </div>
                </div>
              )}

              {document.type.description && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">
                    À propos de ce type de document
                  </p>
                  <p className="text-sm">{document.type.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Prévisualisation du document si c'est une image ou un PDF */}
          {(document.fileUrl.match(/\.(jpg|jpeg|png|gif|webp)$/i) ||
            document.fileUrl.match(/\.pdf$/i)) && (
            <Card>
              <CardHeader>
                <CardTitle>Aperçu</CardTitle>
              </CardHeader>
              <CardContent>
                {document.fileUrl.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                  <img
                    src={document.fileUrl}
                    alt={document.type.displayName}
                    className="w-full rounded-lg border"
                  />
                ) : (
                  <iframe
                    src={document.fileUrl}
                    className="w-full h-[600px] rounded-lg border"
                    title={document.type.displayName}
                  />
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar avec infos formateur et actions */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <User className="h-4 w-4" />
                Formateur
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm font-medium">
                  {document.trainer.firstName} {document.trainer.lastName}
                </p>
                <p className="text-sm text-muted-foreground">
                  {document.trainer.user.email}
                </p>
              </div>

              {document.trainer.phone && (
                <div>
                  <p className="text-xs text-muted-foreground">Téléphone</p>
                  <p className="text-sm">{document.trainer.phone}</p>
                </div>
              )}

              <Button asChild variant="outline" size="sm" className="w-full">
                <Link href={`/admin/trainers/${document.trainer.id}`}>
                  Voir le profil
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Actions */}
          {document.status === "PENDING" && (
            <DocumentActions documentId={document.id} />
          )}
        </div>
      </div>
    </div>
  );
}
