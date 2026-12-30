import React, { useEffect, useRef, useState } from "react";
import { MapPin, CheckCircle2, Copy, Eye, Bookmark, Share2 } from "lucide-react";
import { addToast } from "../utils/toast";
import { shareBloodRequest } from "../utils/shareBloodRequest";

function getInitials(name) {
  return name.split(" ").slice(0, 2).map((n) => n[0]).join("").toUpperCase();
}

// Same summary format the donor modal copies, so a coordinator gets the
// identical text from the grid without opening the modal first (#227).
async function copyDonorSummary(donor) {
  const summary = `Donor: ${donor.name} | Blood Type: ${donor.bloodGroup} | City: ${donor.city} | Status: ${donor.available ? "Available" : "Unavailable"}`;
  if (!navigator.clipboard?.writeText) {
    addToast({ type: "error", title: "Copy failed", message: "Clipboard access is not available here.", duration: 3000 });
    return;
  }
  try {
    await navigator.clipboard.writeText(summary);
    addToast({ type: "success", title: "Copied!", message: "Donor summary copied to clipboard.", duration: 3000 });
  } catch {
    addToast({ type: "error", title: "Copy failed", message: "Please copy details manually.", duration: 3000 });
  }
}


function DonorCard({ donor, distance = null, onRequest, onCancel, onViewDetails, isSaved = false, onToggleSave, style }) {
  const [shareLinks, setShareLinks] = useState(null);
  const firstShareLink = useRef(null);
  const hasDistance = typeof distance === "number" && Number.isFinite(distance);

  useEffect(() => {
    if (shareLinks) firstShareLink.current?.focus();
  }, [shareLinks]);

  const handleCardKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onViewDetails(donor);
    }
  };

  const handleShareRequest = async (event) => {
    event.stopPropagation();
    const result = await shareBloodRequest(donor);
    setShareLinks(result.type === "fallback" ? result.urls : null);
  };

  return (
    <article
      className={`donor-card${!donor.available ? " unavailable" : ""}`}
      style={style}
      onClick={() => onViewDetails(donor)}
      role="button"
      tabIndex={0}
      aria-label={`View profile of ${donor.name}${donor.isNew ? ", new donor" : ""}`}
      onKeyDown={handleCardKeyDown}
    >
      <div className="donor-card-top">
        <div className="donor-avatar">{getInitials(donor.name)}</div>
        <div className="donor-badges">
          {donor.isNew && <span className="badge badge-new">New</span>}
          <span
            className="badge badge-blood"
            title={`Blood group: ${donor.bloodGroup}`}
            aria-label={`Blood group: ${donor.bloodGroup}`}
          >
            {donor.bloodGroup}
          </span>
          <span className={`badge ${donor.available ? "badge-available" : "badge-unavailable"}`}>
            {donor.available ? "Available" : "Unavailable"}
          </span>
        </div>
      </div>

      <div className="donor-name">{donor.name}</div>
      <div className="donor-location">
        <div
          className="donor-city"
          title={`Located in ${donor.city}`}
          aria-label={`Located in ${donor.city}`}
        >
          <MapPin size={13} aria-hidden="true" />
          {donor.city}
        </div>
        {hasDistance && (
          <span className="donor-distance" title="Approximate distance using illustrative mock coordinates">
            {distance} km away
          </span>
        )}
      </div>

      <div
        className="donor-card-footer"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        {donor.requested ? (
          <>
            <div className="btn-requested">
              <CheckCircle2 size={14} />
              Request Sent
            </div>
            <button
              className="btn btn-ghost"
              style={{ padding: "5px 10px", fontSize: "12px" }}
              onClick={(e) => { e.stopPropagation(); onCancel(donor.id); }}
              aria-label={`Undo request to ${donor.name}`}
            >
              Undo
            </button>
          </>
        ) : (
          <button
            className="btn btn-primary btn-request"
            disabled={!donor.available}
            onClick={(e) => { e.stopPropagation(); onRequest(donor.id); }}
            aria-label={`Request ${donor.name}`}
          >
            {donor.available ? "Request Donor" : "Unavailable"}
          </button>
        )}
        <button
          type="button"
          className="btn btn-ghost donor-card-copy"
          onClick={(e) => { e.stopPropagation(); void copyDonorSummary(donor); }}
          aria-label={`Copy details for ${donor.name}`}
          title="Copy donor info"
        >
          <Copy size={14} />
        </button>
        <button
          type="button"
          className="btn btn-ghost donor-card-share"
          onClick={handleShareRequest}
          aria-label={`Share request for ${donor.name}`}
          title="Share request"
        >
          <Share2 size={14} />
        </button>
        {onToggleSave && (
          <button
            type="button"
            className={`btn-save-donor${isSaved ? " saved" : ""}`}
            onClick={(e) => { e.stopPropagation(); onToggleSave(donor.id); }}
            aria-label={`${isSaved ? "Remove" : "Save"} ${donor.name} ${isSaved ? "from" : "to"} shortlist`}
            aria-pressed={isSaved}
            title={isSaved ? "Remove from saved" : "Save donor"}
          >
            <Bookmark size={15} fill={isSaved ? "currentColor" : "none"} />
          </button>
        )}
        <button
          className="btn-view-details"
          onClick={(e) => { e.stopPropagation(); onViewDetails(donor); }}
          aria-label="View details"
          title="View profile"
        >
          <Eye size={15} />
        </button>
      </div>
      {shareLinks && (
        <div
          className="donor-card-share-options"
          role="group"
          aria-label={`Share options for ${donor.name}`}
          onClick={(event) => event.stopPropagation()}
          onKeyDown={(event) => event.stopPropagation()}
        >
          <a ref={firstShareLink} className="btn btn-ghost" href={shareLinks.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp">
            WhatsApp
          </a>
          <a className="btn btn-ghost" href={shareLinks.x} target="_blank" rel="noopener noreferrer" aria-label="Share on X">
            X
          </a>
        </div>
      )}
    </article>
  );
}

export default React.memo(DonorCard);
