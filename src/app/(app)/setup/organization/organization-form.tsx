"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { ArrowLeft } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { buttonClasses } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { saveOrganizationInfo } from "../actions";
import { idleState } from "../form-state";
import { BranchAddresses } from "./branch-addresses";

type Values = {
  companyType: string;
  companyStartDate: string;
  numberOfBranches: string;
  primaryPhone: string;
  secondaryPhone: string;
  companyEmail: string;
  companyWebsite: string;
  country: string;
  state: string;
  city: string;
  headquartersAddress: string;
  branchAddresses: string[];
  vision: string;
  mission: string;
};


export function OrganizationForm({
  initial,
  countries,
  companyTypes,
  backHref,
  today,
}: {
  /** Today's date (YYYY-MM-DD), worked out on the server so both sides agree. */
  today: string;
  initial: Values;
  countries: string[];
  companyTypes: string[];
  backHref: Route;
}) {
  const [state, action] = useActionState(saveOrganizationInfo, idleState);
  const v = (state.values as Values | undefined) ?? initial;
  const err = state.fieldErrors ?? {};
  const countryList = v.country && !countries.includes(v.country) ? [v.country, ...countries] : countries;

  return (
    <form
      action={action}
      noValidate
      className="space-y-8"
      key={`${state.savedAt ?? 0}-${JSON.stringify(state.values ?? {})}`}
    >
      {state.message && <Alert tone={state.status === "success" ? "success" : "error"}>{state.message}</Alert>}
      <p className="text-ink-muted text-sm">
        Fields marked <span className="text-danger">*</span> are needed to continue. You can save for later at any time.
      </p>

      <fieldset className="space-y-6">
        <legend className="text-ink mb-4 font-semibold">Company</legend>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Company type" required error={err.companyType}>
            {(p) => (
              <>
                <Input {...p} name="companyType" list="company-types" defaultValue={v.companyType} maxLength={100} />
                <datalist id="company-types">
                  {companyTypes.map((t) => (
                    <option key={t} value={t} />
                  ))}
                </datalist>
              </>
            )}
          </Field>
          <Field label="Company start date" error={err.companyStartDate}>
            {(p) => (
              <Input {...p} name="companyStartDate" type="date" max={today} defaultValue={v.companyStartDate} />
            )}
          </Field>
          <Field label="Number of branches" hint="Not counting your headquarters." error={err.numberOfBranches}>
            {(p) => (
              <Input
                {...p}
                name="numberOfBranches"
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                defaultValue={v.numberOfBranches}
              />
            )}
          </Field>
          <Field label="Company website" hint="For example company.com" error={err.companyWebsite}>
            {(p) => <Input {...p} name="companyWebsite" type="url" inputMode="url" defaultValue={v.companyWebsite} />}
          </Field>
        </div>
      </fieldset>

      <fieldset className="space-y-6">
        <legend className="text-ink mb-4 font-semibold">Contact</legend>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Company email" required error={err.companyEmail}>
            {(p) => (
              <Input
                {...p}
                name="companyEmail"
                type="email"
                inputMode="email"
                autoComplete="email"
                defaultValue={v.companyEmail}
              />
            )}
          </Field>
          <Field label="Primary phone number" required error={err.primaryPhone}>
            {(p) => <Input {...p} name="primaryPhone" type="tel" autoComplete="tel" defaultValue={v.primaryPhone} />}
          </Field>
          <Field label="Secondary phone number" error={err.secondaryPhone}>
            {(p) => <Input {...p} name="secondaryPhone" type="tel" defaultValue={v.secondaryPhone} />}
          </Field>
        </div>
      </fieldset>

      <fieldset className="space-y-6">
        <legend className="text-ink mb-4 font-semibold">Headquarters and branches</legend>
        <div className="grid gap-6 sm:grid-cols-3">
          <Field label="Country" required error={err.country}>
            {(p) => (
              <Select {...p} name="country" defaultValue={v.country} autoComplete="country-name">
                <option value="">Choose a country</option>
                {countryList.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="State" required error={err.state}>
            {(p) => <Input {...p} name="state" autoComplete="address-level1" defaultValue={v.state} maxLength={100} />}
          </Field>
          <Field label="City" required error={err.city}>
            {(p) => <Input {...p} name="city" autoComplete="address-level2" defaultValue={v.city} maxLength={100} />}
          </Field>
        </div>
        <Field label="Headquarters address" required error={err.headquartersAddress}>
          {(p) => (
            <Textarea
              {...p}
              name="headquartersAddress"
              rows={2}
              autoComplete="street-address"
              defaultValue={v.headquartersAddress}
              maxLength={500}
            />
          )}
        </Field>
        <BranchAddresses initial={v.branchAddresses} error={err.branchAddresses} />
      </fieldset>

      <fieldset className="space-y-6">
        <legend className="text-ink mb-4 font-semibold">Vision and mission</legend>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Company vision" error={err.vision}>
            {(p) => <Textarea {...p} name="vision" defaultValue={v.vision} maxLength={2000} />}
          </Field>
          <Field label="Company mission" error={err.mission}>
            {(p) => <Textarea {...p} name="mission" defaultValue={v.mission} maxLength={2000} />}
          </Field>
        </div>
      </fieldset>

      <div className="border-line flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Link href={backHref} className={buttonClasses("ghost", "lg")}>
          <ArrowLeft aria-hidden className="size-4" />
          Back
        </Link>
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <SubmitButton name="intent" value="draft" variant="secondary" size="lg">
            Save for later
          </SubmitButton>
          <SubmitButton name="intent" value="continue" size="lg">
            Save and continue
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}
