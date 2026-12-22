import { test, expect } from '@playwright/test';

test.describe('E2E Flow 1: Browse -> Search -> Detail', () => {
  test('allows browsing the 13 games, searching, and viewing detail with rules', async ({
    page,
  }) => {
    await page.goto('/games?bypass_geo=true');
    await expect(page.locator('h1')).toContainText('Explore All Games');

    const searchInput = page.locator('input[placeholder*="Search games"]');
    await searchInput.fill('Juwa');

    const juwaLink = page.locator('a[href="/games/juwa2"]').first();
    await juwaLink.click();

    await expect(page).toHaveURL(/\/games\/juwa2/);
    await expect(page.locator('h1')).toContainText('Juwa 2.0');
    await expect(page.locator('text=Read the full game rules')).toBeVisible();
  });
});

test.describe('E2E Flow 2: Sign Up -> Verify Email -> Login -> Account', () => {
  test('completes authentication flows and navigates to account dashboard', async ({ page }) => {
    // Navigate to signup
    await page.goto('/signup?bypass_geo=true');
    await expect(page.locator('h1')).toContainText('Create Your Account');

    // Fill registration form
    await page.fill('input#fullName', 'Alex Morgan');
    await page.fill('input#email', 'alex.morgan.test@example.com');
    await page.fill('input#password', 'P@ssword123!');
    await page.fill('input#confirmPassword', 'P@ssword123!');
    await page.fill('input#dob', '05/12/1992');

    // Check terms checkbox
    const termsCheckbox = page.locator('input#terms');
    await termsCheckbox.check();

    // Submit
    const submitBtn = page.locator('button[type="submit"]');
    await submitBtn.click();

    // Should redirect to verify email
    await expect(page).toHaveURL(/\/verify-email/);
    await expect(page.locator('text=Check your inbox')).toBeVisible();

    // Navigate to login
    await page.goto('/login?bypass_geo=true');
    await page.fill('input#email', 'alex.morgan.test@example.com');
    await page.fill('input#password', 'P@ssword123!');
    await page.locator('button[type="submit"]').click();

    // Should arrive on account dashboard
    await expect(page).toHaveURL(/\/account/);
    await expect(page.locator('h1')).toContainText('Player Account');
    await expect(page.locator('text=Gold Coins')).toBeVisible();
    await expect(page.locator('text=Sweeps Coins')).toBeVisible();
  });
});

test.describe('E2E Flow 3: FAQ Accordion Expansion', () => {
  test('expands accordion questions and exposes answer copy', async ({ page }) => {
    await page.goto('/?bypass_geo=true');

    // Locate first FAQ trigger
    const faqTrigger = page.locator('button:has-text("How do I create an account?")').first();
    await faqTrigger.scrollIntoViewIfNeeded();

    // Verify initial closed state
    await expect(faqTrigger).toHaveAttribute('aria-expanded', 'false');

    // Click to expand
    await faqTrigger.click();

    // Verify expanded state
    await expect(faqTrigger).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('text=Click "Join" or "Create Free Account"')).toBeVisible();
  });
});

test.describe('E2E Flow 4: Affiliate Lead Submission', () => {
  test('opens lead modal on /affiliates and sends the partner application to /api/affiliate', async ({
    page,
  }) => {
    // Never send a real application email from e2e: mock the API response.
    let posted: Record<string, unknown> | null = null;
    await page.route('**/api/affiliate', async (route) => {
      posted = route.request().postDataJSON() as Record<string, unknown>;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
      });
    });

    await page.goto('/affiliates?bypass_geo=true');

    // Click Apply Now button
    const applyBtn = page.locator('button:has-text("Apply Now")').first();
    await applyBtn.click();

    // Modal dialog opens
    const modal = page.locator('[role="dialog"]');
    await expect(modal).toBeVisible();
    await expect(modal).toContainText('Apply to VIP Partners');

    // Fill application form
    await modal.getByPlaceholder('e.g. Alex Morgan').fill('Jordan River');
    await modal.getByPlaceholder('alex@example.com').fill('jordan@creators.test');
    await modal.locator('select').selectOption('YouTube Creator');
    await modal.getByPlaceholder('https://twitch.tv/...').fill('https://youtube.com/@jordangaming');

    // Submit application
    await modal.locator('button[type="submit"]').click();

    // Confirm success state (only after the API confirms)
    await expect(page.locator('text=Application Received!')).toBeVisible();
    expect(posted).toMatchObject({
      name: 'Jordan River',
      email: 'jordan@creators.test',
      channel: 'YouTube Creator',
      url: 'https://youtube.com/@jordangaming',
      website: '',
    });
  });

  test('shows an error with affiliates@ when /api/affiliate fails', async ({ page }) => {
    await page.route('**/api/affiliate', (route) =>
      route.fulfill({
        status: 502,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: false,
          error:
            'Could not send your application right now. Please email affiliates@99sweepstakes.com.',
        }),
      }),
    );
    await page.goto('/affiliates?bypass_geo=true');
    await page.locator('button:has-text("Apply Now")').first().click();
    const modal = page.locator('[role="dialog"]');
    await modal.getByPlaceholder('e.g. Alex Morgan').fill('Jordan River');
    await modal.getByPlaceholder('alex@example.com').fill('jordan@creators.test');
    await modal.getByPlaceholder('https://twitch.tv/...').fill('https://youtube.com/@jordangaming');
    await modal.locator('button[type="submit"]').click();
    await expect(modal.getByRole('alert')).toContainText('affiliates@99sweepstakes.com');
    await expect(page.locator('text=Application Received!')).toHaveCount(0);
  });
});

test.describe('E2E Flow 5: Cookie Consent Management', () => {
  test('displays cookie banner and saves visitor preferences', async ({ page }) => {
    await page.goto('/?bypass_geo=true');

    // Check banner presence
    const banner = page.locator('text=We Value Your Privacy');
    await expect(banner).toBeVisible();

    // Click Accept All
    const acceptAllBtn = page.locator('button:has-text("Accept All")');
    await acceptAllBtn.click();

    // Banner should disappear
    await expect(banner).not.toBeVisible();

    // Verify localStorage contains consent
    const consent = await page.evaluate(() => localStorage.getItem('99s_cookie_consent'));
    expect(consent).toBeTruthy();
    const parsed = JSON.parse(consent || '{}');
    expect(parsed.analytics).toBe(true);
  });
});

test.describe('E2E Flow 6: Territorial Restriction (Geo Gate)', () => {
  test('restricts visitors from banned US jurisdictions to /not-available', async ({ page }) => {
    // Simulate visitor from Washington state (WA)
    await page.goto('/?geo_state=WA');

    // Middleware rewrites to /not-available
    await expect(page.locator('h1')).toContainText('Service Not Available in Your Area');
    await expect(
      page.locator('text=99sweepstakes is not available in your state or jurisdiction'),
    ).toBeVisible();

    // Test bypass parameter
    await page.goto('/?bypass_geo=true');
    await expect(page.locator('text=Play Free. Win Real Cash.')).toBeVisible();
  });
});
