import { test, expect } from "@playwright/test";

test.describe("Homepage", () => {
  test("should display landing page", async ({ page }) => {
    await page.goto("/");

    // Vérifier que la page se charge
    await expect(page).toHaveTitle(/Skool/);
  });

  test("should have sign-in link", async ({ page }) => {
    await page.goto("/");

    // Vérifier la présence d'un lien vers sign-in
    const signInLink = page.getByRole("link", { name: /sign.in|connexion/i });
    await expect(signInLink).toBeVisible();
  });
});

test.describe("Missions page (protected)", () => {
  test("should redirect to sign-in when not authenticated", async ({ page }) => {
    await page.goto("/missions");

    // Devrait rediriger vers la page de connexion
    await expect(page).toHaveURL(/sign-in/);
  });
});
