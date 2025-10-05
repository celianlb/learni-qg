import { requireTrainerProfile } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { ApplicationCard } from "@/components/applications/ApplicationCard";
import { Card, CardContent } from "@/components/ui/card";
import { FileText } from "lucide-react";

export default async function ApplicationsPage() {
  const { trainer } = await requireTrainerProfile();

  // Récupérer les candidatures du formateur
  const applications = await prisma.application.findMany({
    where: { trainerId: trainer.id },
    include: {
      mission: {
        include: {
          skills: {
            include: { skill: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Mes candidatures</h1>
        <p className="text-muted-foreground mt-2">
          Suivez l&apos;état de vos candidatures aux missions
        </p>
      </div>

      {applications.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Aucune candidature pour le moment</p>
            <p className="text-sm mt-2">
              Parcourez les{" "}
              <a href="/missions" className="text-primary underline">
                missions disponibles
              </a>{" "}
              pour candidater
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {applications.map((application) => (
            <ApplicationCard key={application.id} application={application} />
          ))}
        </div>
      )}
    </div>
  );
}
