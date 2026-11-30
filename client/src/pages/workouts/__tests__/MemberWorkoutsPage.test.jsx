import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { MemberWorkoutsPage } from '../MemberWorkoutsPage.jsx';
import { workoutApi } from '../../../api/workoutApi.js';
import { coachingApi } from '../../../api/coachingApi.js';

vi.mock('../../../hooks/useToast.js', () => ({
  useToast: () => ({
    showToast: vi.fn(),
    dismissToast: vi.fn(),
  }),
}));

vi.mock('../../../api/workoutApi.js', () => ({
  workoutApi: {
    getMyPlan: vi.fn(),
    getExercises: vi.fn(),
  },
}));

vi.mock('../../../api/coachingApi.js', () => ({
  coachingApi: {
    getMemberStatus: vi.fn(),
    getTrainersWithCapacity: vi.fn(),
    requestTrainer: vi.fn(),
    cancelRequest: vi.fn(),
  },
}));

describe('MemberWorkoutsPage Component', () => {
  const mockPlan = {
    id: 10,
    title: 'Hypertrophy 3-Day Push/Pull/Legs Split',
    goal: 'Muscle Gain & Strength Foundation',
    difficulty: 'intermediate',
    notes: 'Focus on 2-second negative eccentric tempo on compound movements.',
    trainerName: 'Alex Fernandes',
    days: [
      {
        id: 101,
        dayNumber: 1,
        dayName: 'Day 1 - Push Focus',
        warmupNotes: '5 mins rowing + shoulder mobility',
        exercises: [
          {
            id: 1001,
            exerciseName: 'Barbell Bench Press',
            muscleGroup: 'chest',
            sets: 4,
            reps: '8-10',
            restSeconds: 90,
            notes: 'Pyramid weight on sets 3 & 4',
          },
          {
            id: 1002,
            exerciseName: 'Incline Dumbbell Press',
            muscleGroup: 'chest',
            sets: 3,
            reps: '10-12',
            restSeconds: 60,
            notes: '30-degree incline',
          },
        ],
      },
      {
        id: 102,
        dayNumber: 2,
        dayName: 'Day 2 - Pull Focus',
        warmupNotes: '5 mins jump rope',
        exercises: [
          {
            id: 1003,
            exerciseName: 'Deadlift',
            muscleGroup: 'back',
            sets: 3,
            reps: '5',
            restSeconds: 120,
            notes: 'Conventional stance',
          },
        ],
      },
    ],
  };

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    workoutApi.getExercises.mockResolvedValue([]);
    coachingApi.getMemberStatus.mockResolvedValue({ currentAssignment: null, pendingRequest: null });
    coachingApi.getTrainersWithCapacity.mockResolvedValue([]);
  });

  it('renders clean empty state with connect coach button when member has no plan assigned', async () => {
    workoutApi.getMyPlan.mockResolvedValueOnce(null);
    coachingApi.getMemberStatus.mockResolvedValueOnce({ currentAssignment: null, pendingRequest: null });

    render(
      <MemoryRouter>
        <MemberWorkoutsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('No Workout Plan Assigned Yet')).toBeInTheDocument();
    });

    expect(screen.getByText('Connect With a Personal Coach')).toBeInTheDocument();
  });

  it('renders pending coaching request and cancels it on button click', async () => {
    workoutApi.getMyPlan.mockResolvedValue(null);
    coachingApi.getMemberStatus.mockResolvedValueOnce({
      currentAssignment: null,
      pendingRequest: {
        id: 77,
        trainerName: 'Sarah Khan',
        trainerGender: 'female',
        trainerSpecialization: 'Hatha & Vinyasa Yoga',
        requestedAt: '2026-11-15T10:00:00.000Z',
        notes: 'Interested in core flexibility',
      },
    });
    coachingApi.cancelRequest.mockResolvedValueOnce({ success: true });

    render(
      <MemoryRouter>
        <MemberWorkoutsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Coaching Request Under Review')).toBeInTheDocument();
    });

    expect(screen.getByText('Pending Admin Approval')).toBeInTheDocument();
    expect(screen.getByText('Sarah Khan')).toBeInTheDocument();
    expect(screen.getByText('Hatha & Vinyasa Yoga')).toBeInTheDocument();
    expect(screen.getByText('"Interested in core flexibility"')).toBeInTheDocument();

    const cancelBtn = screen.getByRole('button', { name: /cancel request/i });
    fireEvent.click(cancelBtn);

    await waitFor(() => {
      expect(coachingApi.cancelRequest).toHaveBeenCalledWith(77);
    });
  });

  it('renders assigned coach card on workouts page when member has an active coach', async () => {
    workoutApi.getMyPlan.mockResolvedValueOnce(null);
    coachingApi.getMemberStatus.mockResolvedValueOnce({
      currentAssignment: {
        id: 1,
        trainerName: 'Alex Fernandes',
        trainerGender: 'male',
        status: 'ACTIVE',
        specialization: 'Strength & Hypertrophy',
        experienceYears: 5,
        assignedAt: '2026-10-01',
        trainerEmail: 'trainer.alex@gympilot.com',
        trainerPhone: '+91-9822200002',
        certifications: 'CSCS, ACE Certified Coach',
      },
    });

    render(
      <MemoryRouter>
        <MemberWorkoutsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Alex Fernandes')).toBeInTheDocument();
    });

    expect(screen.getByText('Active Coach')).toBeInTheDocument();
    expect(screen.getByText('Strength & Hypertrophy')).toBeInTheDocument();
    expect(screen.getByText('CSCS')).toBeInTheDocument();
    expect(screen.getByText('trainer.alex@gympilot.com')).toBeInTheDocument();
    expect(screen.getByText('+91-9822200002')).toBeInTheDocument();
    expect(screen.getByText('Workout Plan in Preparation')).toBeInTheDocument();
  });

  it('renders active workout plan, coach details, day switcher, and toggles checklist item', async () => {
    workoutApi.getMyPlan.mockResolvedValueOnce(mockPlan);
    coachingApi.getMemberStatus.mockResolvedValueOnce({
      currentAssignment: {
        id: 1,
        trainerName: 'Alex Fernandes',
        status: 'ACTIVE',
        specialization: 'Strength & Hypertrophy',
      },
    });

    render(
      <MemoryRouter>
        <MemberWorkoutsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Hypertrophy 3-Day Push/Pull/Legs Split')).toBeInTheDocument();
    });

    // Check coach & goal
    expect(screen.getByText('Alex Fernandes')).toBeInTheDocument();
    expect(screen.getByText('Goal: Muscle Gain & Strength Foundation')).toBeInTheDocument();
    expect(screen.getByText('Day 1 - Push Focus')).toBeInTheDocument();
    expect(screen.getByText('Barbell Bench Press')).toBeInTheDocument();
    expect(screen.getByText('4 Sets')).toBeInTheDocument();
    expect(screen.getByText('8-10 Reps')).toBeInTheDocument();

    // Toggle exercise checkbox
    const benchPressCard = screen.getByText('Barbell Bench Press').closest('div[class*="cursor-pointer"]');
    expect(benchPressCard).toBeInTheDocument();

    // Initially 0 of 2 complete (0%)
    expect(screen.getByText('0%')).toBeInTheDocument();

    // Click to complete
    fireEvent.click(benchPressCard);
    expect(screen.getByText('50%')).toBeInTheDocument();

    // Switch to Day 2
    const day2Tab = screen.getByText('Day 2 - Pull Focus');
    fireEvent.click(day2Tab);

    await waitFor(() => {
      expect(screen.getByText('Deadlift')).toBeInTheDocument();
    });
  });

  it('renders grace period active banner with renew button when coach is PAUSED', async () => {
    workoutApi.getMyPlan.mockResolvedValueOnce(null);
    coachingApi.getMemberStatus.mockResolvedValueOnce({
      currentAssignment: {
        id: 2,
        trainerName: 'Sarah Khan',
        trainerGender: 'female',
        status: 'PAUSED',
        specialization: 'Yoga & Flexibility',
        experienceYears: 4,
        assignedAt: '2026-10-01',
        gracePeriodEndsAt: '2026-11-25T00:00:00.000Z',
      },
    });

    render(
      <MemoryRouter>
        <MemberWorkoutsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Coaching Paused — 10-Day Grace Period Active')).toBeInTheDocument();
    });

    expect(screen.getByText('Renew Gym Pass')).toBeInTheDocument();
    expect(screen.getByText('Sarah Khan')).toBeInTheDocument();
  });

  it('renders retryable error state when plan loading fails', async () => {
    workoutApi.getMyPlan.mockRejectedValueOnce(new Error('Network connection timeout'));
    coachingApi.getMemberStatus.mockResolvedValueOnce({ currentAssignment: null });

    render(
      <MemoryRouter>
        <MemberWorkoutsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Network connection timeout')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });

  it('renders connect coach button when member has an active plan but no coach assigned', async () => {
    workoutApi.getMyPlan.mockResolvedValueOnce(mockPlan);
    coachingApi.getMemberStatus.mockResolvedValueOnce({ currentAssignment: null, pendingRequest: null });

    render(
      <MemoryRouter>
        <MemberWorkoutsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Hypertrophy 3-Day Push/Pull/Legs Split')).toBeInTheDocument();
    });

    expect(screen.getByText('1-on-1 Personal Coaching')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /connect with a personal coach/i })).toBeInTheDocument();

    const heroVideo = screen.getByTestId('coaching-hero-video');
    expect(heroVideo).toBeInTheDocument();
    expect(heroVideo).toHaveAttribute('src', '/media/coaching-session.mp4');
    expect(heroVideo.className).toContain('object-[60%_25%]');

    const container = screen.getByTestId('member-workouts-container');
    expect(container.className).toContain('max-w-[1440px]');
  });

  it('renders Movement & Form Library filters, expandable cues, and Training & Recovery visual guide', async () => {
    workoutApi.getMyPlan.mockResolvedValueOnce(null);
    workoutApi.getExercises.mockResolvedValueOnce([
      {
        id: 1,
        name: 'Barbell Bench Press',
        muscleGroup: 'chest',
        equipment: 'Barbell',
        category: 'strength',
      },
      {
        id: 2,
        name: 'Pull-Up',
        muscleGroup: 'back',
        equipment: 'Pull-Up Bar',
        category: 'strength',
      },
    ]);
    coachingApi.getMemberStatus.mockResolvedValueOnce({ currentAssignment: null, pendingRequest: null });

    render(
      <MemoryRouter>
        <MemberWorkoutsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Barbell Bench Press')).toBeInTheDocument();
    });

    expect(screen.getByText('Pull-Up')).toBeInTheDocument();
    expect(screen.getByText('2 Movements')).toBeInTheDocument();

    // Filter by Back muscle group
    fireEvent.click(screen.getByRole('tab', { name: 'Back' }));
    expect(screen.queryByText('Barbell Bench Press')).not.toBeInTheDocument();
    expect(screen.getByText('Pull-Up')).toBeInTheDocument();
    expect(screen.getByText('1 Movement')).toBeInTheDocument();

    // Expand form cue
    const cueBtn = screen.getByRole('button', { name: /view form cues/i });
    fireEvent.click(cueBtn);
    expect(screen.getByText(/Initiate the pull by driving elbows down/i)).toBeInTheDocument();

    // Verify Training & Recovery Visual Guide (.webp assets)
    expect(screen.getByText('Metabolic & Conditioning Prep')).toBeInTheDocument();
    expect(screen.getByText('Mobility & Active Recovery')).toBeInTheDocument();
    const condImg = screen.getByAltText(/prowler sled/i);
    const mobImg = screen.getByAltText(/kettlebell hip/i);
    expect(condImg).toHaveAttribute('src', '/media/discipline-conditioning.webp');
    expect(mobImg).toHaveAttribute('src', '/media/discipline-mobility.webp');
  });

  it('supports Full Body filter tab, arrow-key navigation, and retries failed catalog without blocking routine', async () => {
    workoutApi.getMyPlan.mockResolvedValueOnce(mockPlan);
    coachingApi.getMemberStatus.mockResolvedValueOnce({ currentAssignment: null, pendingRequest: null });
    workoutApi.getExercises
      .mockRejectedValueOnce(new Error('Catalog service unavailable'))
      .mockResolvedValueOnce([
        {
          id: 9,
          name: 'Burpee Complex',
          muscleGroup: 'full_body',
          equipment: 'Bodyweight',
          category: 'conditioning',
        },
      ]);

    render(
      <MemoryRouter>
        <MemberWorkoutsPage />
      </MemoryRouter>
    );

    // Routine renders alongside catalog error
    await waitFor(() => {
      expect(screen.getByText('Hypertrophy 3-Day Push/Pull/Legs Split')).toBeInTheDocument();
      expect(screen.getByText('Catalog service unavailable')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /retry catalog/i }));

    await waitFor(() => {
      expect(screen.getByText('Burpee Complex')).toBeInTheDocument();
    });

    const allTab = screen.getByRole('tab', { name: 'All' });
    allTab.focus();
    fireEvent.keyDown(allTab, { key: 'End' });
    expect(screen.getByRole('tab', { name: 'Cardio' })).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(screen.getByRole('tab', { name: 'Cardio' }), { key: 'ArrowLeft' });
    const fullBodyTab = screen.getByRole('tab', { name: 'Full Body' });
    expect(fullBodyTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Burpee Complex')).toBeInTheDocument();
  });
});
