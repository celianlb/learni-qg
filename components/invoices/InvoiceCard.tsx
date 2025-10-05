import { InvoiceWithAttachments } from "@/domain/billing/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Calendar, Euro, FileText, CheckCircle, Clock, XCircle, AlertTriangle } from "lucide-react";
import Link from "next/link";

type Props = {
  invoice: InvoiceWithAttachments;
};

function getStatusInfo(status: string) {
  switch (status) {
    case "PAID":
      return {
        label: "Payée",
        color: "bg-green-100 text-green-800",
        icon: <CheckCircle className="h-4 w-4" />,
      };
    case "APPROVED":
      return {
        label: "Approuvée",
        color: "bg-blue-100 text-blue-800",
        icon: <CheckCircle className="h-4 w-4" />,
      };
    case "SUBMITTED":
    case "UNDER_REVIEW":
      return {
        label: "En cours de review",
        color: "bg-yellow-100 text-yellow-800",
        icon: <Clock className="h-4 w-4" />,
      };
    case "REJECTED":
      return {
        label: "Rejetée",
        color: "bg-red-100 text-red-800",
        icon: <XCircle className="h-4 w-4" />,
      };
    case "DRAFT":
    default:
      return {
        label: "Brouillon",
        color: "bg-gray-100 text-gray-800",
        icon: <AlertTriangle className="h-4 w-4" />,
      };
  }
}

export function InvoiceCard({ invoice }: Props) {
  const statusInfo = getStatusInfo(invoice.status);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <CardTitle className="text-lg">Facture {invoice.number}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Mission ID: {invoice.missionId}
            </p>
          </div>
          <Badge className={statusInfo.color}>
            <span className="flex items-center gap-1">
              {statusInfo.icon}
              {statusInfo.label}
            </span>
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground text-xs">Date d&apos;émission</p>
            <div className="flex items-center gap-1 mt-1">
              <Calendar className="h-3 w-3" />
              <span>{format(invoice.issueDate, "d MMM yyyy", { locale: fr })}</span>
            </div>
          </div>

          <div>
            <p className="text-muted-foreground text-xs">Date d&apos;échéance</p>
            <div className="flex items-center gap-1 mt-1">
              <Calendar className="h-3 w-3" />
              <span>{format(invoice.dueDate, "d MMM yyyy", { locale: fr })}</span>
            </div>
          </div>

          <div>
            <p className="text-muted-foreground text-xs">Montant TTC</p>
            <div className="flex items-center gap-1 mt-1 font-semibold">
              <Euro className="h-3 w-3" />
              <span>
                {invoice.amountTTC.toFixed(2)} {invoice.currency}
              </span>
            </div>
          </div>
        </div>

        <div className="text-sm space-y-1">
          <p>
            <span className="text-muted-foreground">Montant HT :</span>{" "}
            {invoice.amountHT.toFixed(2)} {invoice.currency}
          </p>
          <p>
            <span className="text-muted-foreground">TVA ({(invoice.vatRate * 100).toFixed(0)}%) :</span>{" "}
            {(invoice.amountTTC - invoice.amountHT).toFixed(2)} {invoice.currency}
          </p>
        </div>

        {invoice.attachments.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">Pièces jointes :</p>
            <div className="flex flex-wrap gap-2">
              {invoice.attachments.map((att) => (
                <Badge key={att.id} variant="outline">
                  <FileText className="h-3 w-3 mr-1" />
                  {att.type}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {invoice.reviewNotes && (
          <div className="p-3 bg-muted rounded-md text-sm">
            <p className="font-medium mb-1">Notes de review :</p>
            <p className="text-muted-foreground">{invoice.reviewNotes}</p>
          </div>
        )}

        <div className="flex gap-2">
          <Button asChild variant="outline" size="sm" className="flex-1">
            <Link href={`/invoices/${invoice.id}`}>Voir les détails</Link>
          </Button>

          {invoice.pdfUrl && (
            <Button asChild variant="outline" size="sm">
              <a href={invoice.pdfUrl} target="_blank" rel="noopener noreferrer">
                <FileText className="h-4 w-4 mr-2" />
                PDF
              </a>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
