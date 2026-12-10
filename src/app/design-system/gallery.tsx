"use client";

import { useState } from "react";
import { FileText, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Stepper } from "@/components/ui/stepper";
import { Tag } from "@/components/ui/tag";

const swatches = [
  ["brand-600 · #162838", "bg-brand-600"],
  ["brand-50", "bg-brand-50"],
  ["accent-500 · #4a9dff", "bg-accent-500"],
  ["accent-700 · #1f6fd1", "bg-accent-700"],
  ["accent-100 · #e8f2ff", "bg-accent-100"],
  ["ink · #000000", "bg-ink"],
  ["ink-muted · #6b6b6b", "bg-ink-muted"],
  ["ink-subtle · #757474", "bg-ink-subtle"],
  ["surface-muted · #f8f8f8", "bg-surface-muted"],
  ["line · #e3e3e3", "bg-line"],
  ["line-strong · #8a8f94", "bg-line-strong"],
  ["disabled · #babfc4", "bg-disabled"],
  ["success", "bg-success"],
  ["warning", "bg-warning"],
  ["danger", "bg-danger"],
  ["info", "bg-info"],
] as const;

export function Gallery() {
  const [loading, setLoading] = useState(false);
  const [branches, setBranches] = useState(["Sample branch A", "Sample branch B", "Sample branch C"]);
  return (
    <div className="space-y-8">
      <PageHeader
        title="Design system"
        description="Tokens and components derived from the Figma setup screens. Status colours are still provisional."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Design system" }]}
        actions={<Badge tone="warning">Awaiting design approval</Badge>}
      />

      <Card>
        <CardHeader title="Colour tokens" />
        <CardBody className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {swatches.map(([name, cls]) => (
            <div key={name} className="space-y-1.5">
              <div className={`border-line h-12 rounded-md border ${cls}`} />
              <p className="text-ink-muted font-mono text-xs">{name}</p>
            </div>
          ))}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Buttons & badges" />
        <CardBody className="flex flex-wrap items-center gap-3">
          <Button>
            <Plus aria-hidden className="size-4" /> Add employee
          </Button>
          <Button variant="secondary">Save draft</Button>
          <Button variant="ghost">Cancel</Button>
          <Button variant="danger">Archive</Button>
          <Button
            loading={loading}
            onClick={() => {
              setLoading(true);
              setTimeout(() => setLoading(false), 1500);
            }}
          >
            {loading ? "Saving…" : "Click to see loading"}
          </Button>
          <Button disabled>Disabled</Button>
          <span className="bg-line mx-2 h-6 w-px" />
          <Badge tone="success">Active</Badge>
          <Badge tone="warning">Pending approval</Badge>
          <Badge tone="danger">Rejected</Badge>
          <Badge tone="info">Onboarding</Badge>
          <Badge>Archived</Badge>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Stepper" description="Organization setup (brief §5)" />
        <CardBody>
          <Stepper
            current={2}
            steps={[
              { label: "Account Settings", description: "Configure standards used in your organization", href: "#" },
              {
                label: "Organization Information",
                description: "Organization information to get the system up and running",
              },
              {
                label: "Entities & Departments",
                description: "Configure entities and departments in your organization",
              },
            ]}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Form fields" description="Labels, required markers, help text and errors" />
        <CardBody className="grid gap-5 sm:grid-cols-2">
          <Field label="Company email" required hint="We'll send account notices here.">
            {(p) => <Input type="email" placeholder="hr@company.com" {...p} />}
          </Field>
          <Field label="Company website" error="Enter a full web address, like https://company.com">
            {(p) => <Input defaultValue="company" {...p} />}
          </Field>
          <Field label="Company type" required>
            {(p) => (
              <Select defaultValue="" {...p}>
                <option value="" disabled>
                  Choose a company type
                </option>
                <option>Private limited company</option>
                <option>Public limited company</option>
                <option>Non-profit</option>
              </Select>
            )}
          </Field>
          <Field label="Company start date">{(p) => <Input type="date" {...p} />}</Field>
          <Field label="Vision and mission" className="sm:col-span-2">
            {(p) => <Textarea placeholder="What your organization stands for" {...p} />}
          </Field>
          <div className="flex flex-wrap gap-2 sm:col-span-2" aria-label="Branch addresses (sample)">
            {branches.map((b) => (
              <Tag key={b} label={b} onRemove={() => setBranches((xs) => xs.filter((x) => x !== b))} />
            ))}
          </div>
          <div className="border-line-strong bg-surface-muted text-ink-muted grid h-20 place-items-center rounded-md border border-dashed sm:col-span-2">
            Upload Company Logo
          </div>
          <Checkbox id="ack" label="I have read and accept the employee handbook" />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Empty state" />
        <EmptyState
          icon={FileText}
          title="No documents yet"
          description="Upload contracts, IDs and certificates here. Only HR and the employee can see them."
          action={<Button variant="secondary">Upload document</Button>}
        />
      </Card>
    </div>
  );
}
