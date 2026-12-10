"use client";

import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { idleState } from "../(app)/setup/form-state";
import { createOrganization } from "./actions";

export function CreateOrganizationForm() {
  const [state, action] = useActionState(createOrganization, idleState);
  return (
    <form action={action} noValidate className="space-y-5" key={JSON.stringify(state.values ?? {})}>
      {state.message && <Alert tone="error">{state.message}</Alert>}
      <Field
        label="Organization name"
        required
        hint="Your company's name as your employees know it. You can change it later."
        error={state.fieldErrors?.name}
      >
        {(p) => (
          <Input
            {...p}
            name="name"
            autoComplete="organization"
            defaultValue={state.values?.name as string | undefined}
            maxLength={200}
            autoFocus
          />
        )}
      </Field>
      <SubmitButton className="w-full" size="lg" pendingLabel="Creating…">
        Create organization
      </SubmitButton>
    </form>
  );
}
