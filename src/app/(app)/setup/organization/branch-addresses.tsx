"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tag } from "@/components/ui/tag";

/**
 * Branch addresses as removable chips (Figma 1500:7002). Type an address and
 * press Enter or "Add". Each chip is sent with the form as a hidden input.
 */
export function BranchAddresses({ initial, error }: { initial: string[]; error?: string }) {
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState("");
  const [note, setNote] = useState("");
  const id = useId();

  const add = () => {
    const value = draft.trim();
    if (!value) return;
    if (items.some((i) => i.toLowerCase() === value.toLowerCase())) {
      setNote(`"${value}" is already in the list.`);
      return;
    }
    setItems([...items, value]);
    setDraft("");
    setNote(`Added ${value}.`);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault(); // add the chip instead of submitting the form
      add();
    }
  };

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-ink text-sm font-medium">
        Branch addresses
      </label>
      <p id={`${id}-hint`} className="text-ink-subtle text-xs">
        Add each branch&apos;s address, one at a time. Leave this empty if you only have your headquarters.
      </p>
      <div className="flex gap-2">
        <Input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          maxLength={500}
          placeholder="e.g. 12 Marina Road, Lagos Island"
          aria-describedby={`${id}-hint${error ? ` ${id}-error` : ""}`}
          aria-invalid={error ? true : undefined}
        />
        <Button type="button" variant="secondary" onClick={add} className="h-11 shrink-0">
          <Plus aria-hidden className="size-4" />
          Add
        </Button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-danger px-3 text-xs font-medium">
          {error}
        </p>
      )}
      {items.length > 0 && (
        <ul className="flex flex-wrap gap-2 pt-1" aria-label="Branch addresses added">
          {items.map((item) => (
            <li key={item}>
              <Tag
                label={item}
                onRemove={() => {
                  setItems(items.filter((i) => i !== item));
                  setNote(`Removed ${item}.`);
                  document.getElementById(id)?.focus();
                }}
              />
              <input type="hidden" name="branchAddresses" value={item} />
            </li>
          ))}
        </ul>
      )}
      <p className="sr-only" aria-live="polite">
        {note}
      </p>
    </div>
  );
}
