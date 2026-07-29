import type { TrialState } from "@/domain/entities";

describe("premiumStore debug toggle", () => {
  const setup = () => {
    jest.resetModules();
    const premiumGatewayMock = {
      isConfigured: true,
      cached: () => ({
        isPremium: false,
        unlockedThemes: [],
        activePlan: null,
        resolvedAt: 0
      }),
      activeTrial: () => null,
      configure: jest.fn(async () => {}),
      refresh: jest.fn(async () => ({
        isPremium: true,
        unlockedThemes: [],
        activePlan: "annual",
        resolvedAt: Date.now()
      })),
      purchaseLifetime: jest.fn(async () => ({
        isPremium: true,
        unlockedThemes: [],
        activePlan: "lifetime",
        resolvedAt: Date.now()
      })),
      purchaseAnnual: jest.fn(async () => ({
        isPremium: true,
        unlockedThemes: [],
        activePlan: "annual",
        resolvedAt: Date.now()
      })),
      purchaseMonthly: jest.fn(async () => ({
        isPremium: true,
        unlockedThemes: [],
        activePlan: "monthly",
        resolvedAt: Date.now()
      })),
      purchaseTheme: jest.fn(async () => ({
        isPremium: false,
        unlockedThemes: ["ice"],
        activePlan: null,
        resolvedAt: Date.now()
      })),
      restore: jest.fn(async () => ({
        isPremium: true,
        unlockedThemes: [],
        activePlan: "lifetime",
        resolvedAt: Date.now()
      })),
      startTrial: jest.fn(
        async (_planId: "annual" | "monthly"): Promise<TrialState | null> =>
          null
      ),
      validatePromoCode: jest.fn(async () => ({
        valid: false,
        reason: "not_found"
      }))
    };

    jest.doMock("@/data/container", () => ({
      container: {
        premium: premiumGatewayMock
      }
    }));

    jest.doMock("@/data/repositories/PremiumRepository", () => ({
      PurchaseCancelledError: class PurchaseCancelledError extends Error {}
    }));

    let usePremium: typeof import("./premiumStore").usePremium;
    jest.isolateModules(() => {
      ({ usePremium } =
        jest.requireActual<typeof import("./premiumStore")>("./premiumStore"));
    });

    return { usePremium: usePremium!, premiumGatewayMock };
  };

  test("debug premium follows the local override without an entitlement", () => {
    const { usePremium } = setup();

    usePremium.setState({ entitlementPremium: false, isPremium: false });
    usePremium.getState().setDebugPremiumEnabled(true);
    expect(usePremium.getState().isPremium).toBe(true);

    usePremium.getState().setDebugPremiumEnabled(false);
    expect(usePremium.getState().isPremium).toBe(false);
    expect(usePremium.getState().activePlan).toBeNull();
  });

  test("setDebugPremiumEnabled does not disable paid entitlement", async () => {
    const { usePremium } = setup();

    usePremium.setState({
      entitlementPremium: true,
      isPremium: true,
      debugPremiumEnabled: true
    });

    usePremium.getState().setDebugPremiumEnabled(false);
    expect(usePremium.getState().isPremium).toBe(true);
  });

  test("hydrate reconciles premium with the billing gateway", async () => {
    const { usePremium, premiumGatewayMock } = setup();

    await usePremium.getState().hydrate();

    expect(premiumGatewayMock.configure).toHaveBeenCalledTimes(1);
    expect(premiumGatewayMock.refresh).toHaveBeenCalledTimes(1);
    expect(usePremium.getState().isPremium).toBe(true);
    expect(usePremium.getState().activePlan).toBe("annual");
  });

  test("startTrial delegates to the billing gateway", async () => {
    const { usePremium, premiumGatewayMock } = setup();

    await expect(usePremium.getState().startTrial("annual")).resolves.toBeNull();

    expect(premiumGatewayMock.startTrial).toHaveBeenCalledWith("annual");
    expect(usePremium.getState().isPremium).toBe(false);
  });

  test("a successful trial unlocks premium immediately", async () => {
    const { usePremium, premiumGatewayMock } = setup();
    const trial = {
      planId: "annual" as const,
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
      kind: "trial" as const
    };
    premiumGatewayMock.startTrial.mockResolvedValueOnce(trial);

    await expect(usePremium.getState().startTrial("annual")).resolves.toEqual(
      trial
    );

    expect(usePremium.getState().isPremium).toBe(true);
    expect(usePremium.getState().activePlan).toBe("annual");
  });
});
