"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ChipGroup } from "@/components/ui/ChipGroup";
import { CalendarIcon, ClockIcon, FlagIcon, PinIcon, SwapIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { Stepper } from "@/components/ui/Stepper";
import { Switch } from "@/components/ui/Switch";
import { Textarea } from "@/components/ui/Textarea";
import { TextInput } from "@/components/ui/TextInput";
import { formatDate, formatTime12, istNow } from "@/lib/travel-intention/ist";
import {
  defaultValues,
  FLEX_WINDOWS,
  MAX_TRAVELLERS,
  MIN_TRAVELLERS,
  NOTES_MAX_LENGTH,
  validateTravelIntention,
  type TravelIntentionErrors,
  type TravelIntentionField,
  type TravelIntentionValues,
} from "@/lib/travel-intention/schema";

const FIELD_ORDER: TravelIntentionField[] = ["from", "to", "date", "time", "flexWindow", "travellers", "notes"];

/** DOM selector to focus for each field (radio group and stepper focus their first control). */
const FOCUS_TARGET: Record<TravelIntentionField, string> = {
  from: "#ti-from",
  to: "#ti-to",
  date: "#ti-date",
  time: "#ti-time",
  flexible: "#ti-flexible",
  flexWindow: `#ti-window-${FLEX_WINDOWS[0]}`,
  travellers: "#ti-travellers button",
  notes: "#ti-notes",
};

// Short labels so all three chips share one row at 375px; the legend says "earlier or later".
const WINDOW_OPTIONS = FLEX_WINDOWS.map((m) => ({
  value: String(m),
  label: m < 60 ? `${m} min` : `${m / 60} ${m === 60 ? "hour" : "hours"}`,
}));

/** Route and When share one 3-column template (field | swap-width gutter | field) so edges line up. */
const FIELD_ROW = "grid gap-4 sm:grid-cols-[minmax(0,1fr)_3rem_minmax(0,1fr)]";

/**
 * Date/time inputs: the native picker icon is stretched invisibly over the field (the whole field opens the
 * picker) so our leading icon is the only one shown; empty values render muted like a placeholder.
 */
const PICKER_FIELD =
  "relative data-[empty=true]:text-content-muted " +
  "[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 " +
  "[&::-webkit-calendar-picker-indicator]:h-auto [&::-webkit-calendar-picker-indicator]:w-auto " +
  "[&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0";

const noopSubscribe = () => () => {};

function focusField(field: TravelIntentionField) {
  document.querySelector<HTMLElement>(FOCUS_TARGET[field])?.focus();
}

const card = "rounded-vit-lg border border-line-default bg-surface-page p-6 shadow-vit-card";

export function TravelIntentionForm() {
  const [values, setValues] = useState<TravelIntentionValues>(defaultValues);
  const [errors, setErrors] = useState<TravelIntentionErrors>({});
  const [attempted, setAttempted] = useState(false);
  const [preview, setPreview] = useState<TravelIntentionValues | null>(null);
  const previewRef = useRef<HTMLElement>(null);

  // Today's date in India time, for the date input's `min`. Read only on the client (never during
  // prerender, where the clock is unavailable); undefined until hydrated.
  const todayIST = useSyncExternalStore(
    noopSubscribe,
    () => istNow(new Date()).date,
    () => undefined,
  );

  useEffect(() => {
    if (preview) previewRef.current?.focus();
  }, [preview]);

  function update(next: TravelIntentionValues) {
    setValues(next);
    // After a failed attempt, keep messages in sync as the user corrects fields.
    if (attempted) {
      const r = validateTravelIntention(next);
      setErrors(r.success ? {} : r.errors);
    }
  }

  function set<K extends TravelIntentionField>(field: K, value: TravelIntentionValues[K]) {
    update({ ...values, [field]: value });
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAttempted(true);
    const r = validateTravelIntention(values);
    if (r.success) {
      setErrors({});
      setPreview(r.data);
      return;
    }
    setErrors(r.errors);
    const first = FIELD_ORDER.find((f) => r.errors[f]);
    if (first) focusField(first);
  }

  if (preview) {
    return <PreviewPanel ref={previewRef} data={preview} onEdit={() => { setPreview(null); setTimeout(() => focusField("from"), 0); }} />;
  }

  const errorFields = FIELD_ORDER.filter((f) => errors[f]);

  return (
    <form noValidate aria-label="Create travel intention" onSubmit={onSubmit} className={`${card} flex flex-col gap-5`}>
      {errorFields.length > 0 ? (
        <div
          role="alert"
          className="flex flex-col gap-2 rounded-vit-md border border-line-danger bg-status-danger-bg p-4 text-status-danger-text"
        >
          <p className="text-label">
            Please fix {errorFields.length === 1 ? "this field" : `these ${errorFields.length} fields`} to continue:
          </p>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-body-sm">
            {errorFields.map((f) => (
              <li key={f}>
                <a
                  href={FOCUS_TARGET[f].split(" ")[0]}
                  className="underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus"
                  onClick={(e) => {
                    e.preventDefault();
                    focusField(f);
                  }}
                >
                  {errors[f]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
        <legend className="mb-2 p-0 text-h3 text-content-primary">Route</legend>
        <div className={FIELD_ROW}>
          <TextInput
            id="ti-from"
            label="Starting location"
            leadingIcon={<PinIcon />}
            value={values.from}
            onChange={(e) => set("from", e.target.value)}
            error={errors.from}
            autoComplete="off"
            required
          />
          <IconButton
            label="Swap locations"
            onClick={() => update({ ...values, from: values.to, to: values.from })}
            className="justify-self-center sm:col-start-2 sm:mt-7"
          >
            <SwapIcon className="sm:rotate-90" />
          </IconButton>
          <TextInput
            id="ti-to"
            label="Destination"
            leadingIcon={<FlagIcon />}
            placeholder="e.g. Chennai Airport"
            value={values.to}
            onChange={(e) => set("to", e.target.value)}
            error={errors.to}
            autoComplete="off"
            required
          />
        </div>
        <p className="text-caption text-content-secondary">
          Either end can be VIT Vellore. Use the swap button to reverse your journey.
        </p>
      </fieldset>

      <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
        <legend className="mb-2 p-0 text-h3 text-content-primary">When</legend>
        <div className={FIELD_ROW}>
          <TextInput
            id="ti-date"
            type="date"
            label="Travel date"
            leadingIcon={<CalendarIcon />}
            className={PICKER_FIELD}
            containerClassName="sm:col-start-1"
            data-empty={values.date === ""}
            min={todayIST}
            value={values.date}
            onChange={(e) => set("date", e.target.value)}
            error={errors.date}
            required
          />
          <TextInput
            id="ti-time"
            type="time"
            label="Departure time (IST)"
            leadingIcon={<ClockIcon />}
            className={PICKER_FIELD}
            containerClassName="sm:col-start-3"
            data-empty={values.time === ""}
            value={values.time}
            onChange={(e) => set("time", e.target.value)}
            error={errors.time}
            required
          />
        </div>

        <div className="mt-2 flex flex-col gap-4 rounded-vit-lg border border-line-default bg-surface-subtle p-4">
          <Switch
            id="ti-flexible"
            label="Flexible timing"
            description="I can leave a little earlier or later than my departure time."
            checked={values.flexible}
            onCheckedChange={(v) => set("flexible", v)}
          />
          {values.flexible ? (
            <ChipGroup
              legend="Leave up to this much earlier or later"
              name="ti-window"
              options={WINDOW_OPTIONS}
              value={String(values.flexWindow)}
              onValueChange={(v) => set("flexWindow", Number(v))}
              error={errors.flexWindow}
            />
          ) : null}
        </div>
      </fieldset>

      <Stepper
        id="ti-travellers"
        label="Total students travelling (including you)"
        min={MIN_TRAVELLERS}
        max={MAX_TRAVELLERS}
        value={values.travellers}
        onValueChange={(n) => set("travellers", n)}
        hint={`Between ${MIN_TRAVELLERS} and ${MAX_TRAVELLERS} students.`}
        error={errors.travellers}
      />

      <Textarea
        id="ti-notes"
        label="Additional preferences or notes"
        optional
        placeholder="e.g. I have two suitcases and would like to leave right after my last exam."
        helperText="Please don't share phone numbers or other personal details here."
        rows={3}
        value={values.notes}
        maxLength={NOTES_MAX_LENGTH}
        onChange={(e) => set("notes", e.target.value)}
        error={errors.notes}
      />

      <div className="flex flex-col-reverse gap-4 border-t border-line-default pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-caption text-content-secondary sm:max-w-xs">
          Creating a travel intention doesn&apos;t book transport.
        </p>
        <Button type="submit" className="w-full sm:w-auto">
          Find Compatible Travellers
        </Button>
      </div>
    </form>
  );
}

function PreviewPanel({
  data,
  onEdit,
  ref,
}: {
  data: TravelIntentionValues;
  onEdit: () => void;
  ref: React.Ref<HTMLElement>;
}) {
  const rows: [string, string][] = [
    ["Route", `${data.from} → ${data.to}`],
    ["Date", formatDate(data.date)],
    ["Departure time", `${formatTime12(data.time)} IST`],
    ["Flexibility", data.flexible ? `Flexible: ± ${data.flexWindow} minutes` : "Not flexible"],
    ["Students travelling", `${data.travellers} (including you)`],
    ["Notes", data.notes || "None"],
  ];
  return (
    <section ref={ref} tabIndex={-1} aria-labelledby="preview-heading" className={`${card} flex flex-col gap-6 outline-none`}>
      <div className="flex flex-col gap-3">
        <p className="w-fit rounded-vit-full bg-status-warning-bg px-3 py-1 text-label-sm text-status-warning-text">
          Demonstration only
        </p>
        <h2 id="preview-heading" className="text-h2 text-content-primary">
          Preview of your travel intention
        </h2>
        <p className="text-body text-content-secondary">
          Your details look valid. This is a demonstration: nothing has been saved or submitted, no travel intention has
          been created, and no travellers have been matched.
        </p>
      </div>
      <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-[10rem_minmax(0,1fr)]">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-label text-content-secondary">{k}</dt>
            <dd className="min-w-0 break-words text-body text-content-primary">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="border-t border-line-default pt-6">
        <Button variant="secondary" onClick={onEdit} className="w-full sm:w-auto">
          Edit details
        </Button>
      </div>
    </section>
  );
}
