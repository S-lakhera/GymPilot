import { renderHook, waitFor, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { usePlans } from "../usePlans.js";
import { planApi } from "../../api/planApi.js";
import { categoryApi } from "../../api/categoryApi.js";

vi.mock("../../api/planApi.js", () => ({
  planApi: {
    listPlans: vi.fn(),
  },
}));

vi.mock("../../api/categoryApi.js", () => ({
  categoryApi: {
    listCategories: vi.fn(),
  },
}));

describe("usePlans Hook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches active plans and categories on mount and filters by selected category (snake_case shape)", async () => {
    const mockPlans = [
      { id: 1, name: "Strength 30", category_id: 1, price: 1999 },
      { id: 2, name: "Cardio 30", category_id: 2, price: 1499 },
    ];
    const mockCategories = [
      { id: 1, name: "Strength Training" },
      { id: 2, name: "Cardio & HIIT" },
    ];

    planApi.listPlans.mockResolvedValueOnce(mockPlans);
    categoryApi.listCategories.mockResolvedValueOnce(mockCategories);

    const { result } = renderHook(() => usePlans());

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.plans).toEqual(mockPlans);
    expect(result.current.categories).toEqual(mockCategories);
    expect(result.current.filteredPlans).toEqual(mockPlans);

    // Filter by category 1 (number ID)
    act(() => {
      result.current.setSelectedCategoryId(1);
    });

    expect(result.current.filteredPlans).toHaveLength(1);
    expect(result.current.filteredPlans[0].name).toBe("Strength 30");

    // Restore All Categories
    act(() => {
      result.current.setSelectedCategoryId("all");
    });
    expect(result.current.filteredPlans).toHaveLength(2);
  });

  it("filters correctly with camelCase categoryId shape returned by planService", async () => {
    // planService normalises DB rows → camelCase before sending to client
    const mockPlans = [
      { id: 3, name: "CrossFit Elite Monthly", categoryId: 3, price: 2999 },
      { id: 4, name: "Yoga Flex 30", categoryId: 4, price: 1299 },
    ];
    const mockCategories = [
      { id: 3, name: "CrossFit & Functional" },
      { id: 4, name: "Yoga & Flexibility" },
    ];

    planApi.listPlans.mockResolvedValueOnce(mockPlans);
    categoryApi.listCategories.mockResolvedValueOnce(mockCategories);

    const { result } = renderHook(() => usePlans());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // All categories shows all plans
    expect(result.current.filteredPlans).toHaveLength(2);

    // Selecting category 3 (number) must match camelCase categoryId
    act(() => {
      result.current.setSelectedCategoryId(3);
    });
    expect(result.current.filteredPlans).toHaveLength(1);
    expect(result.current.filteredPlans[0].name).toBe("CrossFit Elite Monthly");

    // Selecting category 4 as string must also match (string coercion)
    act(() => {
      result.current.setSelectedCategoryId("4");
    });
    expect(result.current.filteredPlans).toHaveLength(1);
    expect(result.current.filteredPlans[0].name).toBe("Yoga Flex 30");
  });

  it("preserves live plans when categories request fails", async () => {
    const mockPlans = [
      { id: 10, name: "Strength 30", categoryId: 1, price: 1999 },
    ];

    planApi.listPlans.mockResolvedValueOnce(mockPlans);
    categoryApi.listCategories.mockRejectedValueOnce(new Error("Categories unavailable"));

    const { result } = renderHook(() => usePlans());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.plans).toEqual(mockPlans);
    expect(result.current.filteredPlans).toEqual(mockPlans);
    expect(result.current.categories).toEqual([]);
    expect(result.current.error).toBeNull();
  });
});
