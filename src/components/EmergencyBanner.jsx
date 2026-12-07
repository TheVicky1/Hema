
import { AlertCircle, PhoneCall } from "lucide-react";

export default function EmergencyBanner() {
  return (
    <div
      className="emergency-banner"
      role="note"
      aria-label="Emergency medical guidance"
    >
      <AlertCircle
        className="emergency-banner-icon"
        size={22}
        aria-hidden="true"
      />

      <div className="emergency-banner-content">
        <h3>Emergency Medical Guidance</h3>

        <p>
          HEMA is a community coordination prototype,
          not an emergency medical service.
        </p>

        <p>
          For life-threatening emergencies, immediately
          call local emergency services:{" "}
          <strong>108 / 112 / 911</strong>, or contact
          your nearest hospital blood bank.
        </p>
      </div>

      <PhoneCall
        className="emergency-banner-phone"
        size={22}
        aria-hidden="true"
      />
    </div>
  );
}
