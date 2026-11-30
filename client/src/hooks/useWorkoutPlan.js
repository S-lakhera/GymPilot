import { useState, useEffect, useCallback } from 'react';
import { workoutApi } from '../api/workoutApi.js';
import { useToast } from './useToast.js';

export function useWorkoutPlan() {
  const { showToast } = useToast();
  const [exercises, setExercises] = useState([]);
  const [isLoadingExercises, setIsLoadingExercises] = useState(false);
  const [exercisesError, setExercisesError] = useState(null);

  const fetchExercises = useCallback(async (filters = {}) => {
    setIsLoadingExercises(true);
    setExercisesError(null);
    try {
      const data = await workoutApi.getExercises(filters);
      setExercises(data || []);
      return data;
    } catch (err) {
      const msg = err.message || 'Failed to load exercises catalog.';
      setExercisesError(msg);
      return [];
    } finally {
      setIsLoadingExercises(false);
    }
  }, []);

  useEffect(() => {
    fetchExercises();
  }, [fetchExercises]);

  const addCustomExercise = async (exerciseData) => {
    try {
      const created = await workoutApi.createCustomExercise(exerciseData);
      showToast({
        type: 'success',
        eyebrow: 'VERIFIED',
        message: 'Movement added to exercise library.',
      });
      await fetchExercises();
      return { success: true, exercise: created };
    } catch (err) {
      showToast({
        type: 'danger',
        message: err.message || 'Unable to add movement to exercise library.',
      });
      return { success: false, error: err.message };
    }
  };

  const savePlan = async (planData, planId = null) => {
    try {
      let saved;
      if (planId) {
        saved = await workoutApi.updatePlan(planId, planData);
        showToast({
          type: 'success',
          eyebrow: 'VERIFIED',
          message: 'Training split published. Routine synced to athlete workspace.',
        });
      } else {
        saved = await workoutApi.createPlan(planData);
        showToast({
          type: 'success',
          eyebrow: 'VERIFIED',
          message: 'Training split published. Routine synced to athlete workspace.',
        });
      }
      return { success: true, plan: saved };
    } catch (err) {
      showToast({
        type: 'danger',
        message: err.message || 'Connection interrupted. Unable to publish training split.',
      });
      return { success: false, error: err.message };
    }
  };

  const removePlan = async (planId) => {
    try {
      await workoutApi.deletePlan(planId);
      showToast({
        type: 'info',
        message: 'Training split removed from workspace.',
      });
      return { success: true };
    } catch (err) {
      showToast({
        type: 'danger',
        message: err.message || 'Unable to delete training split.',
      });
      return { success: false, error: err.message };
    }
  };

  return {
    exercises,
    isLoadingExercises,
    exercisesError,
    fetchExercises,
    addCustomExercise,
    savePlan,
    removePlan,
  };
}
