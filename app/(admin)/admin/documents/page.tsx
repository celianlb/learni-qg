import { requireStaff } from "@/lib/auth";
import { trainerDocumentRepository, documentTypeRepository } from "@/data/repositories/document.repository";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Clock, CheckCircle, XCircle, Download } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import prisma from "@/lib/prisma";

export default async function AdminDocumentsPage() {
  await requireStaff();

  // Récupérer tous les documents avec les informations du formateur
  const [pendingDocs, approvedDocs, rejectedDocs] = await Promise.all([
    prisma.trainerDocument.findMany({
      where: { status: "PENDING" },
      include: {
        type: true,
        trainer: {
          include: {
            user: { select: { email: true } },
          },
        },
      },
      orderBy: { uploadedAt: "asc" },
    }),
    prisma.trainerDocument.findMany({
      where: { status: "APPROVED" },
      include: {
        type: true,
        trainer: {
          include: {
            user: { select: { email: true } },
          },
        },
      },
      orderBy: { uploadedAt: "desc" },
      take: 20,
    }),
    prisma.trainerDocument.findMany({
      where: { status: "REJECTED" },
      include: {
        type: true,
        trainer: {
          include: {
            user: { select: { email: true } },
          },
        },
      },
      orderBy: { uploadedAt: "desc" },
      take: 20,
    }),
  ]);

  const stats = {
    pending: pendingDocs.length,
    approved: approvedDocs.length,
    rejected: rejectedDocs.length,
  };

  function DocumentList({ documents }: { documents: typeof pendingDocs }) {
    if (documents.length === 0) {
      return (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Aucun document dans cette catégorie</p>
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="space-y-3">
        {documents.map((doc) => (
          <Card key={doc.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <p className="font-medium truncate">{doc.type.displayName}</p>
                    {doc.status === "PENDING" && (
                      <Badge variant="outline">
                        <Clock className="h-3 w-3 mr-1" />
                        En attente
                      </Badge>
                    )}
                    {doc.status === "APPROVED" && (
                      <Badge variant="default">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Validé
                      </Badge>
                    )}
                    {doc.status === "REJECTED" && (
                      <Badge variant="destructive">
                        <XCircle className="h-3 w-3 mr-1" />
                        Rejeté
                      </Badge>
                    )}
                  </div>

                  <p className="text-sm text-muted-foreground">
                    {doc.trainer.firstName} {doc.trainer.lastName} •{" "}
                    {doc.trainer.user.email}
                  </p>

                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span>
                      Envoyé le {format(doc.uploadedAt, "d MMM yyyy", { locale: fr })}
                    </span>
                    {doc.expiresAt && (
                      <span>
                        Expire le {format(doc.expiresAt, "d MMM yyyy", { locale: fr })}
                      </span>
                    )}
                  </div>

                  {doc.rejectionReason && (
                    <div className="mt-2 p-2 bg-destructive/10 rounded text-xs">
                      <p className="font-medium text-destructive">Motif du rejet :</p>
                      <p className="text-muted-foreground">{doc.rejectionReason}</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <Button asChild variant="outline" size="sm">
                    <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                      <Download className="h-4 w-4 mr-2" />
                      Voir
                    </a>
                  </Button>

                  {doc.status === "PENDING" && (
                    <Button asChild size="sm">
                      <Link href={`/admin/documents/${doc.id}`}>Examiner</Link>
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Gestion des documents</h1>
        <p className="text-muted-foreground mt-2">
          Validez ou rejetez les documents des formateurs
        </p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-amber-600" />
              <div>
                <p className="text-2xl font-bold">{stats.pending}</p>
                <p className="text-sm text-muted-foreground">En attente</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-emerald-600" />
              <div>
                <p className="text-2xl font-bold">{stats.approved}</p>
                <p className="text-sm text-muted-foreground">Validés</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <XCircle className="h-5 w-5 text-destructive" />
              <div>
                <p className="text-2xl font-bold">{stats.rejected}</p>
                <p className="text-sm text-muted-foreground">Rejetés</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Onglets */}
      <Tabs defaultValue="pending" className="w-full">
        <TabsList>
          <TabsTrigger value="pending">
            En attente <Badge variant="secondary" className="ml-2">{stats.pending}</Badge>
          </TabsTrigger>
          <TabsTrigger value="approved">
            Validés <Badge variant="secondary" className="ml-2">{stats.approved}</Badge>
          </TabsTrigger>
          <TabsTrigger value="rejected">
            Rejetés <Badge variant="secondary" className="ml-2">{stats.rejected}</Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-6">
          <DocumentList documents={pendingDocs} />
        </TabsContent>

        <TabsContent value="approved" className="mt-6">
          <DocumentList documents={approvedDocs} />
        </TabsContent>

        <TabsContent value="rejected" className="mt-6">
          <DocumentList documents={rejectedDocs} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
