import { TrainerDocumentWithType } from "@/domain/documents/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { FileText, Calendar, AlertCircle, CheckCircle, Clock } from "lucide-react";

type Props = {
  documents: TrainerDocumentWithType[];
};

function getStatusColor(status: string) {
  switch (status) {
    case "APPROVED":
      return "bg-green-100 text-green-800";
    case "REJECTED":
      return "bg-red-100 text-red-800";
    case "EXPIRED":
      return "bg-orange-100 text-orange-800";
    case "PENDING":
    default:
      return "bg-yellow-100 text-yellow-800";
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case "APPROVED":
      return <CheckCircle className="h-4 w-4" />;
    case "REJECTED":
      return <AlertCircle className="h-4 w-4" />;
    case "EXPIRED":
      return <AlertCircle className="h-4 w-4" />;
    case "PENDING":
    default:
      return <Clock className="h-4 w-4" />;
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "APPROVED":
      return "Approuvé";
    case "REJECTED":
      return "Rejeté";
    case "EXPIRED":
      return "Expiré";
    case "PENDING":
    default:
      return "En attente";
  }
}

export function DocumentsList({ documents }: Props) {
  if (documents.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>Aucun document téléchargé</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Mes documents</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {documents.map((doc) => (
          <Card key={doc.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-base">{doc.type.displayName}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    Code: {doc.type.code}
                  </p>
                </div>
                <Badge className={getStatusColor(doc.status)}>
                  <span className="flex items-center gap-1">
                    {getStatusIcon(doc.status)}
                    {getStatusLabel(doc.status)}
                  </span>
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {doc.issuedAt && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>
                    Émis le {format(doc.issuedAt, "d MMMM yyyy", { locale: fr })}
                  </span>
                </div>
              )}

              {doc.expiresAt && (
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4" />
                  <span className={doc.status === "EXPIRED" ? "text-red-600" : ""}>
                    Expire le {format(doc.expiresAt, "d MMMM yyyy", { locale: fr })}
                  </span>
                </div>
              )}

              {doc.reviewNotes && (
                <div className="p-3 bg-muted rounded-md text-sm">
                  <p className="font-medium mb-1">Notes de review :</p>
                  <p className="text-muted-foreground">{doc.reviewNotes}</p>
                </div>
              )}

              <Button
                asChild
                variant="outline"
                size="sm"
                className="w-full"
              >
                <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                  <FileText className="h-4 w-4 mr-2" />
                  Voir le document
                </a>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
