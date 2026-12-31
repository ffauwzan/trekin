import {
  describe,
  expect,
  it,
} from "vitest";
import {
  isKnownHash,
  LEGACY_REDIRECTS,
  onboardingDestination,
  routeFromHash,
  safeNextPath,
  subtesFromHash,
  type Route,
} from "@/core/config/routes";

describe("routeFromHash", () => {
  it("maps a valid hash to a route", () => {
    expect(routeFromHash("#rencana")).toBe("rencana");
    expect(routeFromHash("#materi")).toBe("materi");
    expect(routeFromHash("#tryout")).toBe("tryout");
    expect(routeFromHash("#deep-learning")).toBe("deep-learning");
    expect(routeFromHash("#konsultasi")).toBe("konsultasi");
  });

  it("maps legacy #timer hash to #deep-learning", () => {
    expect(routeFromHash("#timer")).toBe("deep-learning");
    expect(routeFromHash("#timer/pm")).toBe("deep-learning");
  });

  it("maps legacy #panduan hash to #rencana", () => {
    expect(routeFromHash("#panduan")).toBe("rencana");
  });

  it("returns 'ringkasan' for an empty hash", () => {
    expect(routeFromHash("#")).toBe("ringkasan");
    expect(routeFromHash("")).toBe("ringkasan");
  });

  it("returns 'ringkasan' for unknown routes", () => {
    expect(routeFromHash("#unknown-route")).toBe("ringkasan");
  });
});

describe("isKnownHash", () => {
  it("returns true for valid route hashes", () => {
    expect(isKnownHash("#materi")).toBe(true);
    expect(isKnownHash("#tryout")).toBe(true);
    expect(isKnownHash("#konsultasi")).toBe(true);
  });

  it("returns true for valid route hashes with subtes id", () => {
    expect(isKnownHash("#materi/pu")).toBe(true);
    expect(isKnownHash("#deep-learning/pm")).toBe(true);
  });

  it("returns false for empty hash", () => {
    expect(isKnownHash("#")).toBe(false);
    expect(isKnownHash("")).toBe(false);
  });

  it("returns false for unknown routes", () => {
    expect(isKnownHash("#unknown")).toBe(false);
  });

  it("returns false for hashes with extra segments", () => {
    expect(isKnownHash("#materi/pu/extra")).toBe(false);
  });

  it("returns false for invalid subtes ids", () => {
    expect(isKnownHash("#materi/INVALID")).toBe(false);
  });
});

describe("legacy redirects", () => {
  it.each([
    ["/rencana", "/overview#rencana"],
    ["/materi", "/overview#materi"],
    ["/tryout", "/overview#tryout"],
    ["/profile", "/overview#profil"],
    ["/timer", "/overview#deep-learning"],
    ["/jurnal", "/overview#catatan"],
    ["/konsultasi", "/overview#konsultasi"],
  ])("redirects %s to its dashboard hash", (source, destination) => {
    expect(LEGACY_REDIRECTS).toContainEqual({
      source,
      destination,
      permanent: false,
    });
  });
});

describe("safeNextPath", () => {
  it("returns null for null input", () => {
    expect(safeNextPath(null)).toBeNull();
  });

  it("returns null for empty string", () => {
    expect(safeNextPath("")).toBeNull();
  });

  it("returns null for non-/overview pathnames", () => {
    expect(safeNextPath("/dashboard")).toBeNull();
    expect(safeNextPath("/other#hash")).toBeNull();
  });

  it("returns /overview for valid /overview path without hash", () => {
    expect(safeNextPath("/overview")).toBe("/overview");
    expect(safeNextPath("/overview/")).toBe("/overview");
  });

  it("accepts the admin page as a login destination", () => {
    expect(safeNextPath("/admin")).toBe("/admin");
    expect(safeNextPath("/admin/")).toBe("/admin");
    expect(safeNextPath("/admin/requests")).toBeNull();
  });

  it("returns /overview with hash when hash is known", () => {
    expect(safeNextPath("/overview#materi")).toBe("/overview#materi");
    expect(safeNextPath("/overview#tryout/pu")).toBe("/overview#tryout/pu");
  });

  it("returns null for /overview with unknown hash", () => {
    expect(safeNextPath("/overview#unknown")).toBeNull();
  });

  it("migrates legacy #timer hash in next path", () => {
    expect(safeNextPath("/overview#timer")).toBe("/overview#deep-learning");
  });

  it("migrates legacy #panduan hash in next path", () => {
    expect(safeNextPath("/overview#panduan")).toBe("/overview#rencana");
  });
});

describe("onboardingDestination", () => {
  it("opens Today's Focus at the top when no route was requested", () => {
    expect(onboardingDestination(null)).toBe("/overview#today");
    expect(onboardingDestination("/overview")).toBe("/overview#today");
  });

  it("preserves a requested dashboard route", () => {
    expect(onboardingDestination("/overview#materi")).toBe("/overview#materi");
  });
});

describe("subtesFromHash", () => {
  it("extracts subtes id from materi hash", () => {
    expect(subtesFromHash("#materi/pu")).toBe("pu");
    expect(subtesFromHash("#materi/pm")).toBe("pm");
  });

  it("extracts subtes id from deep-learning hash", () => {
    expect(subtesFromHash("#deep-learning/lbi")).toBe("lbi");
  });

  it("returns null for hashes without subtes id", () => {
    expect(subtesFromHash("#materi")).toBeNull();
    expect(subtesFromHash("#tryout")).toBeNull();
  });

  it("returns null for invalid subtes ids", () => {
    expect(subtesFromHash("#materi/INVALID")).toBeNull();
  });
});

describe("ROUTES constant", () => {
  it("contains the expected routes", () => {
    // Imported via module side effects; verify through routeFromHash behavior
    const routes: Route[] = [
      "ringkasan",
      "rencana",
      "materi",
      "tryout",
      "deep-learning",
      "catatan",
      "profil",
      "konsultasi",
    ];
    routes.forEach((route) => {
      expect(routeFromHash(`#${route}`)).toBe(route);
    });
  });
});
