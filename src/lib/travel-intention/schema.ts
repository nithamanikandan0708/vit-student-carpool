import { z } from "zod";
import { istNow, isValidDateString, isValidTimeString, timeToMinutes } from "./ist";

export const DEFAULT_START_LOCATION = "VIT Vellore";
export const MIN_TRAVELLERS = 1;
export const MAX_TRAVELLERS = 6;
export const NOTES_MAX_LENGTH = 300;
export const LOCATION_MIN_LENGTH = 2;
export const LOCATION_MAX_LENGTH = 100;
export const FLEX_WINDOWS = [30, 60, 120] as const;
export type FlexWindow = (typeof FLEX_WINDOWS)[number];

export type TravelIntentionValues = {
  from: string;
  to: string;
  /** YYYY-MM-DD, interpreted in India Standard Time. */
  date: string;
  /** HH:mm (24h), interpreted in India Standard Time. */
  time: string;
  flexible: boolean;
  /** Minutes either side of the departure time; only meaningful when `flexible`. */
  flexWindow: number;
  /** Total students travelling, including the person creating the intention. */
  travellers: number;
  notes: string;
};

export type TravelIntentionField = keyof TravelIntentionValues;
export type TravelIntentionErrors = Partial<Record<TravelIntentionField, string>>;

export const defaultValues: TravelIntentionValues = {
  from: DEFAULT_START_LOCATION,
  to: "",
  date: "",
  time: "",
  flexible: false,
  flexWindow: 60,
  travellers: 1,
  notes: "",
};

const normalise = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();

const location = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Enter a ${label}.`)
    .min(LOCATION_MIN_LENGTH, `${cap(label)} must be at least ${LOCATION_MIN_LENGTH} characters.`)
    .max(LOCATION_MAX_LENGTH, `${cap(label)} must be ${LOCATION_MAX_LENGTH} characters or fewer.`);

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Builds the schema for a given instant. Date/time rules ("not in the past")
 * are evaluated in Asia/Kolkata against `now`, so the result never depends on
 * the browser's or server's local timezone.
 */
export function createTravelIntentionSchema(now: Date) {
  const today = istNow(now);
  return z
    .object({
      from: location("starting location"),
      to: location("destination"),
      date: z.string().trim().min(1, "Choose a travel date."),
      time: z.string().trim().min(1, "Choose a departure time."),
      flexible: z.boolean(),
      flexWindow: z.number(),
      travellers: z
        .number({ error: `Choose between ${MIN_TRAVELLERS} and ${MAX_TRAVELLERS} students.` })
        .int(`Choose between ${MIN_TRAVELLERS} and ${MAX_TRAVELLERS} students.`)
        .min(MIN_TRAVELLERS, `Choose between ${MIN_TRAVELLERS} and ${MAX_TRAVELLERS} students.`)
        .max(MAX_TRAVELLERS, `Choose between ${MIN_TRAVELLERS} and ${MAX_TRAVELLERS} students.`),
      notes: z.string().trim().max(NOTES_MAX_LENGTH, `Notes must be ${NOTES_MAX_LENGTH} characters or fewer.`),
    })
    .superRefine((v, ctx) => {
      if (v.from.trim() && v.to.trim() && normalise(v.from) === normalise(v.to)) {
        ctx.addIssue({ code: "custom", path: ["to"], message: "Destination must be different from the starting location." });
      }

      let dateOk = false;
      if (v.date.trim()) {
        if (!isValidDateString(v.date)) {
          ctx.addIssue({ code: "custom", path: ["date"], message: "Enter a valid date." });
        } else if (v.date < today.date) {
          ctx.addIssue({ code: "custom", path: ["date"], message: "Travel date can't be in the past (India time)." });
        } else {
          dateOk = true;
        }
      }

      if (v.time.trim()) {
        if (!isValidTimeString(v.time)) {
          ctx.addIssue({ code: "custom", path: ["time"], message: "Enter a valid time." });
        } else if (dateOk && v.date === today.date && timeToMinutes(v.time) <= today.minutes) {
          ctx.addIssue({
            code: "custom",
            path: ["time"],
            message: "Departure time must be later than the current time (India time) for today.",
          });
        }
      }

      if (v.flexible && !(FLEX_WINDOWS as readonly number[]).includes(v.flexWindow)) {
        ctx.addIssue({ code: "custom", path: ["flexWindow"], message: "Choose how flexible your timing is." });
      }
    });
}

export type TravelIntentionResult =
  | { success: true; data: TravelIntentionValues }
  | { success: false; errors: TravelIntentionErrors };

/** Validates form values. `now` is injectable so tests (and servers) control the clock. */
export function validateTravelIntention(values: TravelIntentionValues, now: Date = new Date()): TravelIntentionResult {
  const result = createTravelIntentionSchema(now).safeParse(values);
  if (result.success) return { success: true, data: result.data };
  const errors: TravelIntentionErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as TravelIntentionField | undefined;
    if (field && !errors[field]) errors[field] = issue.message;
  }
  return { success: false, errors };
}
