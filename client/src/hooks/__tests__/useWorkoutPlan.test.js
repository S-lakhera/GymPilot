import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useWorkoutPlan } from '../useWorkoutPlan.js';
import { workoutApi } from '../../api/workoutApi.js';

vi.mock('../../api/workoutApi.js', () => ({
  workoutApi: {
    getExercises: vi.fn(),
    createCustomExercise: vi.fn(),
    updatePlan: vi.fn(),
    createPlan: vi.fn(),
  },
}));

const mockShowToast = vi.fn();
vi.mock('../useToast.js', () => ({
  useToast: () => ({
    showToast: mockShowToast,
  }),
}));

describe('useWorkoutPlan Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    workoutApi.getExercises.mockResolvedValue([]);
  });

  it('shows published and synced toast when saving an active workout plan', async () => {
    workoutApi.updatePlan.mockResolvedValueOnce({ id: 201, isActive: true });

    const { result } = renderHook(() => useWorkoutPlan());

    await act(async () => {
      await result.current.savePlan({ title: 'Strength Split' }, 201, { isActive: true });
    });

    expect(mockShowToast).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'success',
        eyebrow: 'VERIFIED',
        message: 'Training split published. Routine synced to athlete workspace.',
      })
    );
  });

  it('shows inactive save wording without publication or sync claims for an inactive plan', async () => {
    workoutApi.updatePlan.mockResolvedValueOnce({ id: 202 });

    const { result } = renderHook(() => useWorkoutPlan());

    await act(async () => {
      await result.current.savePlan({ title: 'Archived Split' }, 202, { isActive: false });
    });

    expect(mockShowToast).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'success',
        eyebrow: 'SAVED',
        message: 'Training split saved. Routine remains inactive.',
      })
    );
  });
});
