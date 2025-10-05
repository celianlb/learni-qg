import { requireTrainerProfile } from "@/lib/auth";
import { invoiceRepository } from "@/data/repositories/invoice.repository";
import { InvoiceCard } from "@/components/invoices/InvoiceCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PlusCircle, Receipt } from "lucide-react";
import Link from "next/link";

export default async function InvoicesPage() {
  const { trainer } = await requireTrainerProfile();

  const invoices = await invoiceRepository.listByTrainer(trainer.id);

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Mes factures</h1>
          <p className="text-muted-foreground mt-2">
            Gérez vos factures et suivez leur statut
          </p>
        </div>
        <Button asChild style={{ backgroundColor: "#4A6CF6" }}>
          <Link href="/invoices/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Nouvelle facture
          </Link>
        </Button>
      </div>

      {invoices.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Receipt className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Aucune facture créée</p>
            <p className="text-sm mt-2">
              Créez votre première facture pour une mission terminée
            </p>
            <Button asChild className="mt-4" style={{ backgroundColor: "#4A6CF6" }}>
              <Link href="/invoices/new">
                <PlusCircle className="mr-2 h-4 w-4" />
                Créer une facture
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {invoices.map((invoice) => (
            <InvoiceCard key={invoice.id} invoice={invoice} />
          ))}
        </div>
      )}
    </div>
  );
}
