import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { BrowserRouter } from "react-router-dom";
import { PlansDispatcher } from "../PlansDispatcher.jsx";
import { USER_ROLES } from "../../../utils/constants.js";

const mockUseAuth = vi.fn();
vi.mock("../../../hooks/useAuth.js", () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock("../../../hooks/usePlans.js", () => ({
  usePlans: () => ({
    plans: [
      { id: 1, name: "Sample Plan", price: 1999, category_name: "Strength" },
    ],
    categories: [{ id: 1, name: "Strength" }],
    filteredPlans: [
      { id: 1, name: "Sample Plan", price: 1999, category_name: "Strength" },
    ],
    selectedCategoryId: "all",
    setSelectedCategoryId: vi.fn(),
    isLoading: false,
    error: null,
  }),
}));

vi.mock("../../../api/subscriptionApi.js", () => ({
  subscriptionApi: {
    listSubscriptions: vi.fn().mockResolvedValue({ subscriptions: [] }),
  },
}));

describe("PlansDispatcher Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders PublicPlanCatalog for unauthenticated visitors", async () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: false,
      role: null,
    });

    render(
      <BrowserRouter>
        <PlansDispatcher />
      </BrowserRouter>,
    );

    expect(
      await screen.findByText(/Flexible Gym Memberships Designed For Your Goals/i, {}, { timeout: 10000 }),
    ).toBeInTheDocument();
  });

  it("renders MemberPlanCatalog for authenticated members", async () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      role: USER_ROLES.MEMBER,
      user: { firstName: "Aarav" },
    });

    render(
      <BrowserRouter>
        <PlansDispatcher />
      </BrowserRouter>,
    );

    expect(
      await screen.findByRole(
        "heading",
        { level: 1, name: /Plan Catalog & Renewals/i },
        { timeout: 10000 },
      ),
    ).toBeInTheDocument();
  });

  it("renders AdminPlanManagement for authenticated administrators", async () => {
    mockUseAuth.mockReturnValue({
      isAuthenticated: true,
      role: USER_ROLES.ADMIN,
      user: { firstName: "Vikram" },
    });

    render(
      <BrowserRouter>
        <PlansDispatcher />
      </BrowserRouter>,
    );

    expect(
      await screen.findByText(/Plan & Category Management/i, {}, { timeout: 10000 }),
    ).toBeInTheDocument();
  });
});
