import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

export default function MissionNotFound() {
  return (
    <div className="container max-w-2xl py-16">
      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-6 w-6" />
            Mission introuvable
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            La mission que vous recherchez n'existe pas ou a été supprimée.
          </p>
          <div className="flex gap-3">
            <Button asChild variant="outline">
              <Link href="/missions">Voir toutes les missions</Link>
            </Button>
            <Button asChild className="bg-primary hover:bg-primary/90">
              <Link href="/dashboard">Retour au tableau de bord</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
