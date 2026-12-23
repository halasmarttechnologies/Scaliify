import type { AssessmentAnswers } from "./types";
import type { RankingCategory } from "./toolRankings";

/**
 * Which questions the Tool Finder asks, decided by the goal question (step 3).
 *
 *   Starting fresh / replacing an HRIS → all nine questions → HRIS ranking
 *   Looking for an ATS                 → size, region, goal, recruiting, stack → recruiting ranking
 *   Improving performance              → size, region, goal, growth, stack → performance ranking
 *
 * Shared by the wizard (navigation), the server (results) and the lead email
 * (which answers to list), so all three always agree.
 */

/** Wizard step number of each question. Step 10 is the contact form, 11 the results. */
export const QUESTION_STEP = {
  companySize: 1,
  regions: 2,
  currentStatus: 3,
  coreHrNeeds: 4,
  payrollModel: 5,
  recruitingNeeds: 6,
  performanceNeeds: 7,
  timeAttendanceNeeds: 8,
  integrations: 9,
} as const satisfies Record<keyof AssessmentAnswers, number>;

export const CONTACT_STEP = 10;
export const RESULTS_STEP = 11;

const ALL_QUESTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const ATS_QUESTIONS = [1, 2, 3, 6, 9];
const PERFORMANCE_QUESTIONS = [1, 2, 3, 7, 9];

/** The ranking category a goal is looking for. */
export function goalCategory(goal: AssessmentAnswers["currentStatus"]): Exclude<RankingCategory, "payroll_eor"> {
  if (goal === "status_dedicated_ats") return "recruiting";
  if (goal === "status_dedicated_perf") return "performance";
  return "hris";
}

/** Question steps asked for a goal, in order. The last one is always "stack" (step 9). */
export function questionStepsFor(goal: AssessmentAnswers["currentStatus"]): number[] {
  const category = goalCategory(goal);
  if (category === "recruiting") return ATS_QUESTIONS;
  if (category === "performance") return PERFORMANCE_QUESTIONS;
  return ALL_QUESTIONS;
}

/** Every step a visitor passes through for a goal: the questions, then the contact form. */
export function wizardStepsFor(goal: AssessmentAnswers["currentStatus"]): number[] {
  return [...questionStepsFor(goal), CONTACT_STEP];
}

/** The step after `current`, skipping questions the goal does not ask. */
export function nextStep(current: number, goal: AssessmentAnswers["currentStatus"]): number {
  return wizardStepsFor(goal).find((step) => step > current) ?? CONTACT_STEP;
}

/** The step before `current` (0 = back to the intro). */
export function previousStep(current: number, goal: AssessmentAnswers["currentStatus"]): number {
  const earlier = wizardStepsFor(goal).filter((step) => step < current);
  return earlier.length ? earlier[earlier.length - 1] : 0;
}

/** A step that belongs to the goal's path: `step` itself, or the next one on the path. */
export function snapToPath(step: number, goal: AssessmentAnswers["currentStatus"]): number {
  const steps = wizardStepsFor(goal);
  return steps.includes(step) ? step : nextStep(step, goal);
}

/**
 * Clears the answers to questions the goal skips. The wizard pre-fills every
 * question, so without this an ATS seeker would be scored (and emailed) on
 * core HR and payroll choices they never saw.
 */
export function pruneAnswers(answers: AssessmentAnswers): AssessmentAnswers {
  const asked = new Set(questionStepsFor(answers.currentStatus));
  return {
    ...answers,
    coreHrNeeds: asked.has(QUESTION_STEP.coreHrNeeds) ? answers.coreHrNeeds : [],
    payrollModel: asked.has(QUESTION_STEP.payrollModel) ? answers.payrollModel : undefined,
    recruitingNeeds: asked.has(QUESTION_STEP.recruitingNeeds) ? answers.recruitingNeeds : [],
    performanceNeeds: asked.has(QUESTION_STEP.performanceNeeds) ? answers.performanceNeeds : [],
    timeAttendanceNeeds: asked.has(QUESTION_STEP.timeAttendanceNeeds) ? answers.timeAttendanceNeeds : [],
  };
}
