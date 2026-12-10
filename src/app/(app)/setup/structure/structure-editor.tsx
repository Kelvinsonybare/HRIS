"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import type { Route } from "next";
import { ArrowLeft, Building, Layers, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { buttonClasses } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import type { DepartmentRow, EntityRow } from "@/lib/setup/data";
import { addDepartment, addEntity, completeSetup, removeStructureItem } from "../actions";
import { idleState, type SetupFormState } from "../form-state";

/** Message area that announces results politely and errors immediately. */
function Result({ state }: { state: SetupFormState }) {
  if (!state.message) return null;
  return (
    <Alert tone={state.status === "success" ? "success" : "error"} className="mt-3">
      {state.message}
    </Alert>
  );
}

function RemoveButton({ kind, id, name }: { kind: "entity" | "department"; id: string; name: string }) {
  const [state, action] = useActionState(removeStructureItem, idleState);
  return (
    <form action={action} className="flex flex-col items-end">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <SubmitButton variant="ghost" size="sm" aria-label={`Remove ${name}`} pendingLabel="Removing…">
        <Trash2 aria-hidden className="size-4" />
        <span className="sr-only sm:not-sr-only">Remove</span>
      </SubmitButton>
      {state.status === "error" && (
        <p role="alert" className="text-danger max-w-56 text-right text-xs font-medium">
          {state.message}
        </p>
      )}
    </form>
  );
}

function EntityForm() {
  const [state, action] = useActionState(addEntity, idleState);
  const nameRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (state.status === "success") nameRef.current?.focus();
  }, [state.savedAt, state.status]);
  const v = (state.values ?? {}) as Record<string, string>;
  return (
    <form action={action} noValidate key={`${state.savedAt ?? 0}-${JSON.stringify(state.values ?? {})}`}>
      <div className="grid gap-4 sm:grid-cols-[1fr_12rem_auto] sm:items-start">
        <Field label="Entity name" required error={state.fieldErrors?.name}>
          {(p) => <Input {...p} ref={nameRef} name="name" defaultValue={v.name} maxLength={200} />}
        </Field>
        <Field label="Code" hint="Optional, e.g. ACME-NG" error={state.fieldErrors?.code}>
          {(p) => <Input {...p} name="code" defaultValue={v.code} maxLength={30} />}
        </Field>
        <SubmitButton variant="secondary" className="h-11 sm:mt-2" pendingLabel="Adding…">
          Add entity
        </SubmitButton>
      </div>
      <Result state={state} />
    </form>
  );
}

function DepartmentForm({ entities }: { entities: EntityRow[] }) {
  const [state, action] = useActionState(addDepartment, idleState);
  const nameRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (state.status === "success") nameRef.current?.focus();
  }, [state.savedAt, state.status]);
  const v = (state.values ?? {}) as Record<string, string>;
  return (
    <form action={action} noValidate key={`${state.savedAt ?? 0}-${JSON.stringify(state.values ?? {})}`}>
      <div className="grid gap-4 sm:grid-cols-[1fr_14rem_auto] sm:items-start">
        <Field label="Department name" required error={state.fieldErrors?.name}>
          {(p) => <Input {...p} ref={nameRef} name="name" defaultValue={v.name} maxLength={200} />}
        </Field>
        <Field label="Entity" hint="Optional" error={state.fieldErrors?.entityId}>
          {(p) => (
            <Select {...p} name="entityId" defaultValue={v.entityId ?? ""}>
              <option value="">Whole organization</option>
              {entities.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <SubmitButton variant="secondary" className="h-11 sm:mt-2" pendingLabel="Adding…">
          Add department
        </SubmitButton>
      </div>
      <Result state={state} />
    </form>
  );
}

export function StructureEditor({
  entities,
  departments,
  backHref,
  completed,
}: {
  entities: EntityRow[];
  departments: DepartmentRow[];
  backHref: Route;
  completed: boolean;
}) {
  const entityName = new Map(entities.map((e) => [e.id, e.name]));
  const groups = [
    ...entities.map((e) => ({ id: e.id, title: e.name, items: departments.filter((d) => d.entityId === e.id) })),
    {
      id: "org",
      title: "Whole organization",
      items: departments.filter((d) => !d.entityId || !entityName.has(d.entityId)),
    },
  ].filter((g) => g.items.length > 0);

  return (
    <div className="space-y-10">
      <p className="text-ink-muted text-sm">
        Entities are the legal companies or business units in your organization. Departments are the teams people work
        in. Add what you know now. You can change both later.
      </p>

      <section aria-labelledby="entities-title" className="space-y-4">
        <div className="flex items-center gap-2">
          <Building aria-hidden className="text-accent-700 size-5" />
          <h3 id="entities-title" className="text-ink font-semibold">
            Entities <span className="text-ink-subtle font-normal">({entities.length})</span>
          </h3>
        </div>
        {entities.length > 0 ? (
          <ul className="border-line divide-line divide-y rounded-md border">
            {entities.map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-4 px-4 py-2.5">
                <span>
                  <span className="text-ink font-medium">{e.name}</span>
                  {e.code && <span className="text-ink-subtle ml-2 font-mono text-xs">{e.code}</span>}
                </span>
                <RemoveButton kind="entity" id={e.id} name={e.name} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="border-line text-ink-muted rounded-md border border-dashed px-4 py-5 text-center text-sm">
            No entities yet. If your organization is a single company, add it here, or skip straight to departments.
          </p>
        )}
        <EntityForm />
      </section>

      <section aria-labelledby="departments-title" className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers aria-hidden className="text-accent-700 size-5" />
          <h3 id="departments-title" className="text-ink font-semibold">
            Departments <span className="text-ink-subtle font-normal">({departments.length})</span>
          </h3>
        </div>
        {groups.length > 0 ? (
          <div className="space-y-4">
            {groups.map((g) => (
              <div key={g.id}>
                <p className="text-ink-subtle mb-1.5 text-xs font-medium tracking-wide uppercase">{g.title}</p>
                <ul className="border-line divide-line divide-y rounded-md border">
                  {g.items.map((d) => (
                    <li key={d.id} className="flex items-center justify-between gap-4 px-4 py-2.5">
                      <span className="text-ink font-medium">{d.name}</span>
                      <RemoveButton kind="department" id={d.id} name={d.name} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <p className="border-line text-ink-muted rounded-md border border-dashed px-4 py-5 text-center text-sm">
            No departments yet, for example Finance, Operations or Human Resources.
          </p>
        )}
        <DepartmentForm entities={entities} />
      </section>

      <div className="border-line flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Link href={backHref} className={buttonClasses("ghost", "lg")}>
          <ArrowLeft aria-hidden className="size-4" />
          Back
        </Link>
        <form action={completeSetup} className="flex flex-col items-stretch gap-2 sm:items-end">
          <SubmitButton size="lg" pendingLabel="Finishing…">
            {completed ? "Done" : "Finish setup"}
          </SubmitButton>
          {!completed && entities.length + departments.length === 0 && (
            <p className="text-ink-subtle text-xs">You can finish now and add entities and departments later.</p>
          )}
        </form>
      </div>
    </div>
  );
}
