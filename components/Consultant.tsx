"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import type editorial from "@/data/editorial.json";
import { agencyConfig } from "@/lib/agency-config";
import { Photo } from "./Photo";
import { WhatsAppButton } from "./WhatsAppButton";
import { ToolDialog } from "./ToolDialog";

export function Consultant({
  agent,
}: {
  agent: (typeof editorial.agents)[number];
}) {
  const [open, setOpen] = useState(false);
  const draft =
    "Hello " +
    agencyConfig.name +
    ", I would like to speak with " +
    agent.name +
    " about a property in Karachi, Islamabad or Lahore.";
  return (
    <article>
      <button
        type="button"
        className="profile-trigger"
        onClick={() => setOpen(true)}
        aria-label={"View sample profile of " + agent.name}
        aria-haspopup="dialog"
      >
        <Photo
          src={agent.photo}
          alt={"Sample portrait for " + agent.name}
          sizes="(max-width: 750px) 50vw, 25vw"
        />
        <span className="circle">
          <Plus size={19} />
        </span>
      </button>
      <h3>{agent.name}</h3>
      <p className="muted">{agent.role}</p>
      <WhatsAppButton label="Enquire" message={draft} className="text-link" />
      {open && (
        <ToolDialog
          title="Sample profile and portrait"
          variant="profile-dialog"
          onClose={() => setOpen(false)}
        >
          <div className="profile-intro">
            <Photo src={agent.photo} alt="" sizes="155px" />
            <div>
              <h2>{agent.name}</h2>
              <p>{agent.role}</p>
            </div>
          </div>
          <p>{agent.intro}</p>
          <WhatsAppButton label="Enquire via the agency" message={draft} />
        </ToolDialog>
      )}
    </article>
  );
}
