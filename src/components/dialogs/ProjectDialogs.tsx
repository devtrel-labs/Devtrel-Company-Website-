"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import ProjectBrief, { type BriefHandle } from "./ProjectBrief";
import RunningDemo from "./RunningDemo";

function notifyMotion() {
  document.dispatchEvent(new Event("devtrel:dialog"));
}

function dismissBackdrop(event: MouseEvent<HTMLDialogElement>) {
  const dialog = event.currentTarget;
  if (event.target !== dialog) return;

  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  const { clientX: x, clientY: y } = event;
  if (x < left || x > right || y < top || y > bottom) dialog.close();
}

function DialogHead({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className="dialog-head">
      <span>{children}</span>
      <button
        type="button"
        className="close"
        aria-label={label}
        onClick={(event) => event.currentTarget.closest("dialog")?.close()}
      />
    </div>
  );
}

export default function ProjectDialogs() {
  const home = usePathname() === "/";
  const brief = useRef<BriefHandle>(null);
  useEffect(() => {
    // Delegation keeps the original buttons in server-rendered sections.
    function openDialog(event: globalThis.MouseEvent) {
      if (event.defaultPrevented || !(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLButtonElement>("button[data-open]");
      const id = button?.dataset.open;
      if (!id) return;
      const dialog = document.getElementById(id);
      if (!(dialog instanceof HTMLDialogElement) || dialog.open) return;

      if (id === "brief") brief.current?.prepare(button?.dataset.service);
      dialog.showModal();
      dialog.scrollTop = 0;
      notifyMotion();
    }

    document.addEventListener("click", openDialog);
    return () => document.removeEventListener("click", openDialog);
  }, []);

  const events = {
    onClick: dismissBackdrop,
    onClose: notifyMotion,
  };
  return (
    <>
      {home && (
        <dialog id="run" aria-label="Interactive mobile prototype with sample data" {...events}>
          <DialogHead label="Close mobile prototype">
            Interactive prototype <small>Sample data</small>
          </DialogHead>
          <RunningDemo />
        </dialog>
      )}
      <dialog id="brief" aria-labelledby="brief-title" {...events}>
        <DialogHead label="Close brief">Devtrel</DialogHead>
        <ProjectBrief ref={brief} />
      </dialog>
      <dialog id="privacy" aria-labelledby="data-title" {...events}>
        <DialogHead label="Close privacy information">DevTrel Technologies</DialogHead>
        <div className="success">
          <h2 id="data-title">
            Your inquiry<b>.</b>
          </h2>
          <p>
            When you send an inquiry, we store your name, work email, service choices and project
            description in the site’s private database.
          </p>
          <p>
            The site owner can review these details to scope the project and contact you. Your brief
            is never displayed on the site.
          </p>
          <p>
            Please leave passwords, access keys and private customer data out of your description.
          </p>
        </div>
      </dialog>
    </>
  );
}
