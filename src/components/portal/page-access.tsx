"use client";

import { useRef, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { setStaffPages } from "@/app/admin/actions";
import { pageKeys, portalPages, type PortalPage } from "@/lib/portal-pages";
import { Field, Select } from "@/components/portal/ui";

const grid = "grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3";
const tick = "flex cursor-pointer items-center gap-2 text-[13px] text-ink-soft select-none hover:text-ink";
const box = "size-3.5 shrink-0 cursor-pointer accent-ink";
const head = "mb-2 flex items-center justify-between text-xs text-muted";

/** "Add staff member" form: the role select plus a tick per page for staff accounts. Uncontrolled so the form can reset itself. */
export function StaffAccessFields() {
  const [role, setRole] = useState("staff");
  const pagesBox = useRef<HTMLDivElement>(null);
  const setAll = (checked: boolean) => pagesBox.current?.querySelectorAll<HTMLInputElement>("input[type=checkbox]").forEach((input) => (input.checked = checked));

  return (
    <>
      <Field label="Access">
        <Select name="role" defaultValue="staff" onChange={(e) => setRole(e.target.value)}>
          <option value="staff">Staff</option>
          <option value="admin">Admin</option>
        </Select>
      </Field>
      {/* kept in the DOM while hidden so a switch back to Staff keeps the ticks; the server ignores it for admins */}
      <div ref={pagesBox} className={role === "admin" ? "hidden" : ""}>
        <div className={head}>
          <span className="text-[12.5px] font-medium text-ink-soft">Pages</span>
          <span className="flex gap-3">
            <button type="button" onClick={() => setAll(true)} className="hover:text-ink">
              All
            </button>
            <button type="button" onClick={() => setAll(false)} className="hover:text-ink">
              None
            </button>
          </span>
        </div>
        <div className={grid}>
          {portalPages.map(({ key, label }) => (
            <label key={key} className={tick}>
              <input type="checkbox" name="pages" value={key} defaultChecked className={box} />
              {label}
            </label>
          ))}
        </div>
      </div>
    </>
  );
}

/** Team list: one tick box per page for a staff member, saved the moment it is clicked. */
export function StaffPageAccess({ id, pages }: { id: string; pages: string[] | null }) {
  const [chosen, setChosen] = useState<PortalPage[]>(() => (pages === null ? pageKeys : pageKeys.filter((k) => pages.includes(k))));
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const all = chosen.length === pageKeys.length;

  const save = (next: PortalPage[]) => {
    setChosen(next);
    start(async () => {
      const res = await setStaffPages(id, next).catch(() => ({ error: "Could not save. Try again." }));
      setError(res?.error ?? null);
    });
  };
  const toggle = (key: PortalPage) => save(chosen.includes(key) ? chosen.filter((k) => k !== key) : pageKeys.filter((k) => k === key || chosen.includes(k)));

  return (
    <div>
      <div className={head}>
        <span className="flex items-center gap-1.5 font-medium text-ink-soft">
          Pages
          {pending && <Loader2 className="size-3 animate-spin" />}
        </span>
        <button type="button" onClick={() => save(all ? [] : pageKeys)} className="hover:text-ink">
          {all ? "None" : "All"}
        </button>
      </div>
      <div className={grid}>
        {portalPages.map(({ key, label }) => (
          <label key={key} className={tick}>
            <input type="checkbox" checked={chosen.includes(key)} onChange={() => toggle(key)} className={box} />
            {label}
          </label>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
