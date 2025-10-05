// src/app/(auth)/page.tsx
import { SignIn } from "@clerk/nextjs";

export default function HomeAuthPage() {
  return (
    <SignIn
      routing="hash"
      signUpUrl="/sign-up"
      afterSignInUrl="/dashboard"
      appearance={{
        // palette & coins (adapte à tes couleurs)
        variables: {
          colorPrimary: "#4A6CF6",
          borderRadius: "0.75rem",
        },
        elements: {
          card: "bg-background shadow-lg border rounded-xl",
          headerTitle: "text-xl",
          formButtonPrimary:
            "bg-primary text-primary-foreground hover:bg-primary/90",
          footer: "hidden",
        },
      }}
    />
  );
}
