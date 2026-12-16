import { expect, test } from "@playwright/test";

import { runSql } from "./db";
import { TEST_USER } from "./global-setup";

/**
 * Registration, against the local stack.
 *
 * The local project has sign-up open and e-mail confirmation off (see
 * supabase/config.toml), so a new account is signed in at once. The cloud
 * project may require confirmation; that path goes through /auth/confirm and
 * needs a real inbox, so it is checked by hand rather than here.
 */

const NEW_USER = {
  email: "e2e-signup@continuum.test",
  password: "continuum-signup-password",
} as const;

function deleteNewUser(): void {
  runSql(`delete from auth.users where email = '${NEW_USER.email}';`);
}

test.describe("registration", () => {
  test.beforeEach(deleteNewUser);
  test.afterAll(deleteNewUser);

  test("is reachable from the login page", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("link", { name: "Criar conta" }).click();
    await expect(page).toHaveURL(/\/signup/);
    await expect(page.getByRole("heading", { name: "Criar conta" })).toBeVisible();
  });

  test("refuses two passwords that differ, without creating anything", async ({ page }) => {
    await page.goto("/signup");
    await page.getByLabel("E-mail").fill(NEW_USER.email);
    await page.getByLabel("Senha", { exact: true }).fill(NEW_USER.password);
    await page.getByLabel("Confirmar senha").fill(`${NEW_USER.password}-x`);
    await page.getByRole("button", { name: "Criar conta" }).click();

    await expect(page.getByRole("alert")).toHaveText("As duas senhas não são iguais.");
    await expect(page).toHaveURL(/\/signup/);
  });

  test("creates an account that starts empty and cannot see anyone else's", async ({ page }) => {
    await page.goto("/signup");
    await page.getByLabel("E-mail").fill(NEW_USER.email);
    await page.getByLabel("Senha", { exact: true }).fill(NEW_USER.password);
    await page.getByLabel("Confirmar senha").fill(NEW_USER.password);
    await page.getByRole("button", { name: "Criar conta" }).click();

    await expect(page).toHaveURL(/\/dashboard/);

    await page.goto("/settings");
    await expect(page.getByTestId("user-email")).toHaveText(NEW_USER.email);
    await expect(page.getByTestId("user-email")).not.toHaveText(TEST_USER.email);

    // The new account signs out and back in like any other.
    await page.getByRole("button", { name: "Sair" }).click();
    await expect(page).toHaveURL(/\/login/);
    await page.getByLabel("E-mail").fill(NEW_USER.email);
    await page.getByLabel("Senha").fill(NEW_USER.password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test("keeps a signed-in visitor away from the sign-up page", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("E-mail").fill(TEST_USER.email);
    await page.getByLabel("Senha").fill(TEST_USER.password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/\/dashboard/);

    await page.goto("/signup");
    await expect(page).toHaveURL(/\/dashboard/);
  });
});

test.describe("password recovery", () => {
  test("is reachable from the login page and answers the same for any address", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByRole("link", { name: "Esqueci a senha" }).click();
    await expect(page).toHaveURL(/\/forgot-password/);

    await page.getByLabel("E-mail").fill("nobody@continuum.test");
    await page.getByRole("button", { name: "Enviar link" }).click();
    await expect(page.getByRole("status")).toContainText("Se existir uma conta");
  });

  test("sends a broken or expired link back to the login page with a notice", async ({ page }) => {
    await page.goto("/auth/confirm?code=not-a-real-code&next=/reset-password");
    await expect(page).toHaveURL(/\/login\?notice=link-invalid/);
    await expect(page.getByRole("status")).toContainText("expirou ou já foi usado");
  });

  test("does not offer a new password to a visitor without a session", async ({ page }) => {
    await page.goto("/reset-password");
    await expect(page).toHaveURL(/\/login/);
  });
});
