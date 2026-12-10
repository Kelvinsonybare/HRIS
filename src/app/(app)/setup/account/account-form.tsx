"use client";

import { useActionState, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { cn } from "@/lib/cn";
import { DATE_FORMATS, WEEKDAYS, formatDate, type CurrencyOption, type DateFormat } from "@/lib/setup/options";
import { saveAccountSettings } from "../actions";
import { idleState } from "../form-state";

type Values = {
  currencyCode: string;
  timeZone: string;
  dateFormat: string;
  weekStartsOn: string;
  workingDays: string[];
};

// A fixed example date, so the preview reads the same on server and client.
const EXAMPLE = new Date(2026, 2, 31);

export function AccountForm({
  initial,
  currencies,
  timeZones,
}: {
  initial: Values;
  currencies: CurrencyOption[];
  timeZones: string[];
}) {
  const [state, action] = useActionState(saveAccountSettings, idleState);
  const v = (state.values as Values | undefined) ?? initial;
  const [dateFormat, setDateFormat] = useState(v.dateFormat);
  const err = state.fieldErrors ?? {};

  return (
    <form action={action} noValidate className="space-y-8" key={JSON.stringify(state.values ?? {})}>
      {state.message && <Alert tone="error">{state.message}</Alert>}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Currency" required hint="Used for pay and compensation records." error={err.currencyCode}>
          {(p) => (
            <Select {...p} name="currencyCode" defaultValue={v.currencyCode}>
              {currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Time zone" required hint="Dates and deadlines follow this time zone." error={err.timeZone}>
          {(p) => (
            <Select {...p} name="timeZone" defaultValue={v.timeZone}>
              {timeZones.map((z) => (
                <option key={z} value={z}>
                  {z.replaceAll("_", " ")}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>

      <fieldset aria-describedby={err.dateFormat ? "dateFormat-error" : undefined}>
        <legend className="text-ink text-sm font-medium">
          Date format{" "}
          <span className="text-danger" aria-hidden>
            *
          </span>
        </legend>
        <p className="text-ink-subtle mt-0.5 text-xs">How dates appear across HRIS.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {DATE_FORMATS.map((f) => (
            <label
              key={f}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-md border px-3.5 py-3 text-sm transition-colors",
                dateFormat === f ? "border-brand-600 bg-brand-50" : "border-line-strong hover:border-ink",
              )}
            >
              <input
                type="radio"
                name="dateFormat"
                value={f}
                checked={dateFormat === f}
                onChange={() => setDateFormat(f)}
                className="accent-brand-600 size-4"
              />
              <span>
                <span className="text-ink block font-medium">{f}</span>
                <span className="text-ink-subtle block text-xs">e.g. {formatDate(EXAMPLE, f as DateFormat)}</span>
              </span>
            </label>
          ))}
        </div>
        {err.dateFormat && (
          <p id="dateFormat-error" role="alert" className="text-danger mt-1 px-3 text-xs font-medium">
            {err.dateFormat}
          </p>
        )}
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Week starts on" required error={err.weekStartsOn}>
          {(p) => (
            <Select {...p} name="weekStartsOn" defaultValue={v.weekStartsOn}>
              {WEEKDAYS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>

      <fieldset aria-describedby={err.workingDays ? "workingDays-error" : "workingDays-hint"}>
        <legend className="text-ink text-sm font-medium">
          Working days{" "}
          <span className="text-danger" aria-hidden>
            *
          </span>
        </legend>
        <p id="workingDays-hint" className="text-ink-subtle mt-0.5 text-xs">
          The days your organization normally works. Leave rules will build on this later.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {WEEKDAYS.map((d) => (
            <label key={d.value} className="cursor-pointer">
              <input
                type="checkbox"
                name="workingDays"
                value={d.value}
                defaultChecked={v.workingDays.includes(String(d.value))}
                className="peer sr-only"
              />
              <span className="border-line-strong text-ink peer-checked:border-brand-600 peer-checked:bg-brand-600 peer-checked:text-ink-inverse peer-focus-visible:ring-focus inline-flex h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2">
                {d.label.slice(0, 3)}
                <span className="sr-only">{d.label.slice(3)}</span>
              </span>
            </label>
          ))}
        </div>
        {err.workingDays && (
          <p id="workingDays-error" role="alert" className="text-danger mt-1 px-3 text-xs font-medium">
            {err.workingDays}
          </p>
        )}
      </fieldset>

      <div className="border-line flex justify-end border-t pt-6">
        <SubmitButton size="lg" pendingLabel="Saving…">
          Save and continue
        </SubmitButton>
      </div>
    </form>
  );
}
