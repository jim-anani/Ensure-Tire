import { useState, useRef } from "react";

const COLORS = {
  navy: "#0B1929",
  navyMid: "#122338",
  navyLight: "#1A3450",
  gold: "#C9A84C",
  goldLight: "#E2C472",
  white: "#FFFFFF",
  offWhite: "#F4F1EB",
  gray: "#8A9BB0",
  grayLight: "#E8EDF3",
  red: "#C0392B",
  green: "#1A7A4A",
};

const styles = {
  app: {
    fontFamily: "'Georgia', serif",
    background: COLORS.navy,
    minHeight: "100vh",
    maxWidth: 480,
    margin: "0 auto",
    position: "relative",
  },
  // Header
  header: {
    background: COLORS.navy,
    borderBottom: `1px solid ${COLORS.navyLight}`,
    padding: "16px 20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  logo: {
    fontSize: 22,
    fontWeight: 700,
    color: COLORS.gold,
    letterSpacing: 1,
  },
  logoSub: {
    fontSize: 10,
    color: COLORS.gray,
    letterSpacing: 3,
    textTransform: "uppercase",
    marginTop: 2,
  },
  menuBtn: {
    background: "none",
    border: `1px solid ${COLORS.navyLight}`,
    borderRadius: 8,
    color: COLORS.gray,
    padding: "8px 12px",
    cursor: "pointer",
    fontSize: 13,
    display: "flex",
    alignItems: "center",
    gap: 6,
  },
};

// ── Menu Overlay ──────────────────────────────────────────────────────────────
function MenuOverlay({ onClose, onNav }) {
  const items = [
    { id: "enroll", label: "Start Enrollment", icon: "◉", highlight: true },
    { id: "claim", label: "How to Make a Claim", icon: "📋" },
    { id: "contact", label: "Contact Us", icon: "✉" },
    { id: "about", label: "About Us", icon: "ℹ" },
  ];
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(11,25,41,0.97)", zIndex: 200, display: "flex", flexDirection: "column", padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 40 }}>
        <div>
          <div style={{ fontSize: 24, fontWeight: 700, color: COLORS.gold }}>EnSure Tire</div>
          <div style={{ fontSize: 11, color: COLORS.gray, letterSpacing: 3, textTransform: "uppercase" }}>Protection Program</div>
        </div>
        <button onClick={onClose} style={{ background: "none", border: `1px solid ${COLORS.navyLight}`, color: COLORS.gray, borderRadius: 8, padding: "8px 14px", cursor: "pointer", fontSize: 18 }}>✕</button>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
        {items.map(item => (
          <button key={item.id} onClick={() => { onNav(item.id); onClose(); }}
            style={{
              background: item.highlight ? COLORS.gold : COLORS.navyLight,
              border: "none",
              borderRadius: 12,
              padding: "18px 20px",
              display: "flex", alignItems: "center", gap: 14,
              cursor: "pointer",
              textAlign: "left",
              transition: "all 0.15s",
            }}>
            <span style={{ fontSize: 20 }}>{item.icon}</span>
            <span style={{ fontSize: 16, fontWeight: 600, color: item.highlight ? COLORS.navy : COLORS.white, fontFamily: "'Georgia', serif" }}>{item.label}</span>
          </button>
        ))}
      </div>
      <div style={{ textAlign: "center", color: COLORS.gray, fontSize: 12, marginTop: 24 }}>
        © 2026 EnSure Tire Protection Program
      </div>
    </div>
  );
}

// ── Claim Progress Bar ────────────────────────────────────────────────────────
function ClaimProgress({ step }) {
  const stepLabel = ["Tire & Issue", "Photo", "Service Facility", "Submit"];
  return (
    <div style={{ padding: "12px 20px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        {stepLabel.map((label, i) => (
          <div key={i} style={{ textAlign: "center", flex: 1 }}>
            <div style={{
              width: 26, height: 26, borderRadius: "50%", margin: "0 auto 4px",
              background: i < step ? COLORS.gold : i === step - 1 ? COLORS.gold : COLORS.navyLight,
              border: `2px solid ${i <= step - 1 ? COLORS.gold : "#2A4A6B"}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 11, fontWeight: 700,
              color: i <= step - 1 ? COLORS.navy : COLORS.gray,
            }}>
              {i < step - 1 ? "✓" : i + 1}
            </div>
            <div style={{ fontSize: 9, color: i === step - 1 ? COLORS.gold : COLORS.gray, letterSpacing: 0.3, textTransform: "uppercase" }}>{label}</div>
          </div>
        ))}
      </div>
      <div style={{ height: 3, background: COLORS.navyLight, borderRadius: 2, marginTop: 6 }}>
        <div style={{ height: "100%", background: COLORS.gold, borderRadius: 2, width: `${((step - 1) / 3) * 100}%`, transition: "width 0.4s ease" }} />
      </div>
    </div>
  );
}

// ── Claim Page ────────────────────────────────────────────────────────────────
function ClaimPage({ onBack, enrollment = {} }) {
  const [step, setStep] = useState(1);
  const [claim, setClaim] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [shareMode, setShareMode] = useState(false);
  const [shareEmail, setShareEmail] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const fileRef = useRef(null);
  const update = (k, v) => setClaim(prev => ({ ...prev, [k]: v }));

  const TIRES = [
    { key: "lf", label: "Left Front", icon: "↖" },
    { key: "rf", label: "Right Front", icon: "↗" },
    { key: "lr", label: "Left Rear", icon: "↙" },
    { key: "rr", label: "Right Rear", icon: "↘" },
  ];

  const ISSUE_TYPES = [
    "Puncture / nail in tire",
    "Slow leak",
    "Sidewall damage",
    "Blowout",
    "Valve stem issue",
    "Other",
  ];

  const FACILITIES = [
    "Return to original dealership",
    "Other authorized dealer",
    "Discount Tire",
    "Firestone Complete Auto Care",
    "Goodyear Auto Service",
    "Jiffy Lube",
    "Mavis Discount Tire",
    "NTB Tire & Service Centers",
    "Pep Boys",
    "Sears Auto Center",
    "Other — I will specify",
  ];

  const [claimRef] = useState("CLM-" + Math.random().toString(36).substring(2, 8).toUpperCase());

  const shareLink = "https://ensuretire.com/claim/SVC-" + Math.random().toString(36).substring(2, 8).toUpperCase();

  if (submitted) {
    const facility = claim.facility === "Other — I will specify" ? claim.facilityOther : claim.facility;
    const tireName = TIRES.find(t => t.key === claim.tire)?.label || "";
    const vehicle = [enrollment.year, enrollment.make, enrollment.model].filter(Boolean).join(" ") || "your vehicle";
    const customer = enrollment.firstName ? `${enrollment.firstName} ${enrollment.lastName}` : "";

    return (
      <div style={{ padding: "0 0 60px" }}>
        {/* Hero banner */}
        <div style={{ background: `linear-gradient(160deg, #0B3D1F, #0B1929)`, padding: "48px 28px 36px", textAlign: "center", borderBottom: `1px solid #1A7A4A44` }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🛡️</div>
          <h1 style={{ color: COLORS.white, fontSize: 28, fontWeight: 700, marginBottom: 10, lineHeight: 1.3 }}>
            You're Protected.
          </h1>
          <p style={{ color: "#7ECFA0", fontSize: 17, lineHeight: 1.7, marginBottom: 4 }}>
            Your claim has been submitted.
          </p>
          <p style={{ color: COLORS.gray, fontSize: 14, lineHeight: 1.7 }}>
            Drive with confidence — EnSure Tire has you covered.
          </p>
        </div>

        <div style={{ padding: "28px 24px" }}>
          {/* Encouraging message */}
          <div style={{ background: `linear-gradient(135deg, #0B3D1F22, ${COLORS.navyLight})`, borderRadius: 16, padding: 24, marginBottom: 24, border: `1px solid #1A7A4A44`, textAlign: "center" }}>
            <div style={{ fontSize: 22, marginBottom: 12 }}>🛞 Stay Safe on the Road</div>
            <p style={{ color: COLORS.offWhite, fontSize: 15, lineHeight: 1.8, margin: 0 }}>
              {customer ? `${customer.split(" ")[0]}, our` : "Our"} team is on it. We'll review your claim and be in touch within <strong style={{ color: COLORS.gold }}>2 business days</strong>. In the meantime, please hold off on having the tire serviced until you hear from us.
            </p>
          </div>

          {/* Claim summary card */}
          <div style={{ background: COLORS.navyLight, borderRadius: 14, padding: 20, marginBottom: 20 }}>
            <div style={{ fontSize: 11, color: COLORS.gold, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, marginBottom: 14 }}>Claim Summary</div>
            {[
              ["Reference #", claimRef],
              customer && ["Customer", customer],
              vehicle !== "your vehicle" && ["Vehicle", vehicle],
              ["Tire", tireName],
              ["Issue", claim.issueType],
              ["Facility", facility],
              ["Date Filed", new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })],
            ].filter(Boolean).map(([label, value]) => (
              <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: `1px solid #2A4A6B`, gap: 12 }}>
                <span style={{ color: COLORS.gray, fontSize: 13, flexShrink: 0 }}>{label}</span>
                <span style={{ color: COLORS.white, fontSize: 13, fontWeight: 600, textAlign: "right" }}>{value}</span>
              </div>
            ))}
          </div>

          {/* Reminders */}
          <div style={{ background: COLORS.navyLight, borderRadius: 14, padding: 20, marginBottom: 28, borderLeft: `3px solid ${COLORS.gold}` }}>
            <div style={{ fontSize: 11, color: COLORS.gold, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, marginBottom: 12 }}>Important Reminders</div>
            {[
              "Do not have the tire removed or serviced before we contact you",
              "Keep your claim reference number for all future correspondence",
              "Always remind service advisors that tire weights must NOT be removed",
              "Maintain your factory service schedule to keep coverage active",
            ].map((r, i) => (
              <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10 }}>
                <span style={{ color: COLORS.gold, fontSize: 14, flexShrink: 0, marginTop: 2 }}>•</span>
                <span style={{ color: COLORS.offWhite, fontSize: 13, lineHeight: 1.6 }}>{r}</span>
              </div>
            ))}
          </div>

          {/* Contact */}
          <div style={{ background: COLORS.navyLight, borderRadius: 14, padding: 20, marginBottom: 28, textAlign: "center" }}>
            <div style={{ fontSize: 11, color: COLORS.gold, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, marginBottom: 10 }}>Questions? We're Here.</div>
            <div style={{ color: COLORS.offWhite, fontSize: 15, fontWeight: 700, marginBottom: 4 }}>1-800-ENSURE-1</div>
            <div style={{ color: COLORS.gray, fontSize: 13 }}>claims@ensuretire.com</div>
            <div style={{ color: COLORS.gray, fontSize: 12, marginTop: 4 }}>Monday – Friday · 8am – 6pm CST</div>
          </div>

          <button onClick={() => { setSubmitted(false); setStep(1); setClaim({}); onBack(); }}
            style={{ width: "100%", padding: "15px", borderRadius: 12, border: `1px solid ${COLORS.navyLight}`, background: "transparent", color: COLORS.gray, fontSize: 15, cursor: "pointer", fontFamily: "'Georgia', serif" }}>
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const CLAIM_PLACEHOLDER = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#1A3450"/><circle cx="200" cy="140" r="100" fill="#0B1929" stroke="#2A4A6B" stroke-width="8"/><circle cx="200" cy="140" r="60" fill="#1A3450" stroke="#C9A84C" stroke-width="3"/><text x="200" y="258" font-family="Georgia" font-size="14" fill="#8A9BB0" text-anchor="middle">Demo Tire Damage Photo</text></svg>`);

  return (
    <div>
      <ClaimProgress step={step} />
      <div style={{ padding: "20px 24px 100px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <button onClick={step === 1 ? onBack : () => setStep(s => s - 1)}
            style={{ background: "none", border: "none", color: COLORS.gold, cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", gap: 6, padding: 0 }}>
            ← {step === 1 ? "Back" : "Previous"}
          </button>
          <button onClick={() => {
            setClaim({ tire: "lf", issueType: "Puncture / nail in tire", description: "Noticed slow leak on highway, TPMS light came on.", photo: CLAIM_PLACEHOLDER, facility: "Discount Tire" });
            setStep(4);
          }}
            style={{ background: COLORS.navyLight, border: `1px solid ${COLORS.gold}`, borderRadius: 8, color: COLORS.gold, fontSize: 12, padding: "6px 12px", cursor: "pointer", fontFamily: "'Georgia', serif" }}>
            Fill Demo
          </button>
        </div>

        {/* ── STEP 1: Which Tire & Issue ── */}
        {step === 1 && (
          <>
            <h2 style={{ color: COLORS.white, fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Which Tire?</h2>
            <p style={{ color: COLORS.gray, fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>Select the tire that is experiencing the issue, then describe what happened.</p>

            {/* Tire selector — car diagram */}
            <div style={{ background: COLORS.navyLight, borderRadius: 14, padding: 20, marginBottom: 24 }}>
              <div style={{ fontSize: 11, color: COLORS.gray, textTransform: "uppercase", letterSpacing: 2, textAlign: "center", marginBottom: 16 }}>Tap to select tire</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gridTemplateRows: "auto auto auto", gap: 10, alignItems: "center" }}>
                {/* Row 1: LF — — RF */}
                {[TIRES[0], null, TIRES[1]].map((tire, i) => (
                  tire ? (
                    <button key={tire.key} onClick={() => update("tire", tire.key)}
                      style={{
                        background: claim.tire === tire.key ? COLORS.gold : "#1A3450",
                        border: `2px solid ${claim.tire === tire.key ? COLORS.gold : "#2A4A6B"}`,
                        borderRadius: 10, padding: "14px 8px", cursor: "pointer",
                        textAlign: "center", transition: "all 0.2s",
                      }}>
                      <div style={{ fontSize: 20, marginBottom: 4 }}>🛞</div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: claim.tire === tire.key ? COLORS.navy : COLORS.white, fontFamily: "'Georgia', serif" }}>{tire.label}</div>
                    </button>
                  ) : <div key={i} />
                ))}
                {/* Row 2: car body */}
                <div style={{ gridColumn: "1 / -1" }}>
                  <div style={{ background: "#142E4A", borderRadius: 20, height: 70, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ fontSize: 11, color: COLORS.gray, letterSpacing: 2 }}>VEHICLE</span>
                  </div>
                </div>
                {/* Row 3: LR — — RR */}
                {[TIRES[2], null, TIRES[3]].map((tire, i) => (
                  tire ? (
                    <button key={tire.key} onClick={() => update("tire", tire.key)}
                      style={{
                        background: claim.tire === tire.key ? COLORS.gold : "#1A3450",
                        border: `2px solid ${claim.tire === tire.key ? COLORS.gold : "#2A4A6B"}`,
                        borderRadius: 10, padding: "14px 8px", cursor: "pointer",
                        textAlign: "center", transition: "all 0.2s",
                      }}>
                      <div style={{ fontSize: 20, marginBottom: 4 }}>🛞</div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: claim.tire === tire.key ? COLORS.navy : COLORS.white, fontFamily: "'Georgia', serif" }}>{tire.label}</div>
                    </button>
                  ) : <div key={i} />
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                <span style={{ fontSize: 11, color: COLORS.gray }}>← Driver side</span>
                <span style={{ fontSize: 11, color: COLORS.gray }}>Passenger side →</span>
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.gray, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8 }}>
                Issue Type <span style={{ color: COLORS.gold }}>*</span>
              </label>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {ISSUE_TYPES.map(issue => (
                  <button key={issue} onClick={() => update("issueType", issue)}
                    style={{
                      background: claim.issueType === issue ? `${COLORS.gold}22` : COLORS.navyLight,
                      border: `1px solid ${claim.issueType === issue ? COLORS.gold : "#2A4A6B"}`,
                      borderRadius: 10, padding: "13px 16px", cursor: "pointer",
                      textAlign: "left", color: claim.issueType === issue ? COLORS.gold : COLORS.white,
                      fontSize: 15, fontFamily: "'Georgia', serif", transition: "all 0.15s",
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                    }}>
                    {issue}
                    {claim.issueType === issue && <span style={{ fontSize: 16 }}>✓</span>}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 28 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.gray, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8 }}>
                Describe What Happened
              </label>
              <textarea
                placeholder="Briefly describe when and how the issue occurred..."
                value={claim.description || ""}
                onChange={e => update("description", e.target.value)}
                rows={4}
                style={{ width: "100%", background: COLORS.navyLight, border: `1px solid #2A4A6B`, borderRadius: 10, padding: "13px 16px", color: COLORS.white, fontSize: 15, fontFamily: "'Georgia', serif", resize: "vertical", outline: "none", boxSizing: "border-box" }}
              />
            </div>

            <button onClick={() => setStep(2)} disabled={!claim.tire || !claim.issueType}
              style={{ width: "100%", padding: "17px", borderRadius: 12, border: "none", background: claim.tire && claim.issueType ? COLORS.gold : COLORS.navyLight, color: claim.tire && claim.issueType ? COLORS.navy : COLORS.gray, fontSize: 16, fontWeight: 700, cursor: claim.tire && claim.issueType ? "pointer" : "not-allowed", fontFamily: "'Georgia', serif", transition: "all 0.2s" }}>
              Continue — Add Photo →
            </button>
          </>
        )}

        {/* ── STEP 2: Photo ── */}
        {step === 2 && (
          <>
            <h2 style={{ color: COLORS.white, fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Photo of Affected Tire</h2>
            <p style={{ color: COLORS.gray, fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>Take a clear photo showing the damaged area. Include the full sidewall if possible.</p>

            <div style={{ background: COLORS.navyLight, borderRadius: 12, padding: "12px 16px", marginBottom: 24, borderLeft: `3px solid ${COLORS.gold}` }}>
              <div style={{ color: COLORS.offWhite, fontSize: 13, lineHeight: 1.7 }}>
                <strong style={{ color: COLORS.gold }}>Tire selected:</strong> {TIRES.find(t => t.key === claim.tire)?.label}<br />
                <strong style={{ color: COLORS.gold }}>Issue:</strong> {claim.issueType}
              </div>
            </div>

            <input type="file" accept="image/*" capture="environment" ref={fileRef} style={{ display: "none" }}
              onChange={e => {
                const file = e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = ev => update("photo", ev.target.result);
                reader.readAsDataURL(file);
              }} />

            {claim.photo ? (
              <div style={{ borderRadius: 12, overflow: "hidden", border: `2px solid ${COLORS.green}`, marginBottom: 24, position: "relative" }}>
                <img src={claim.photo} alt="Tire damage" style={{ width: "100%", height: 220, objectFit: "cover", display: "block" }} />
                <div style={{ position: "absolute", top: 10, right: 10 }}>
                  <span style={{ background: COLORS.green, color: COLORS.white, fontSize: 12, padding: "4px 10px", borderRadius: 20, fontWeight: 700 }}>✓ Photo Added</span>
                </div>
                <button onClick={() => { update("photo", null); if (fileRef.current) fileRef.current.value = ""; }}
                  style={{ position: "absolute", bottom: 10, right: 10, background: "rgba(192,57,43,0.85)", border: "none", color: COLORS.white, borderRadius: 8, padding: "6px 14px", fontSize: 13, cursor: "pointer" }}>
                  Retake
                </button>
              </div>
            ) : (
              <button onClick={() => fileRef.current?.click()}
                style={{ width: "100%", padding: "36px 24px", background: COLORS.navyLight, border: `2px dashed #2A4A6B`, borderRadius: 12, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, marginBottom: 24 }}>
                <span style={{ fontSize: 40 }}>📷</span>
                <span style={{ color: COLORS.white, fontSize: 16, fontWeight: 600, fontFamily: "'Georgia', serif" }}>Take or Upload Photo</span>
                <span style={{ color: COLORS.gray, fontSize: 13 }}>Tap to open camera or gallery</span>
              </button>
            )}

            <button onClick={() => setStep(3)} disabled={!claim.photo}
              style={{ width: "100%", padding: "17px", borderRadius: 12, border: "none", background: claim.photo ? COLORS.gold : COLORS.navyLight, color: claim.photo ? COLORS.navy : COLORS.gray, fontSize: 16, fontWeight: 700, cursor: claim.photo ? "pointer" : "not-allowed", fontFamily: "'Georgia', serif", transition: "all 0.2s" }}>
              Continue — Select Facility →
            </button>
            {!claim.photo && <p style={{ color: COLORS.gray, fontSize: 12, textAlign: "center", marginTop: 10 }}>A photo is required to continue</p>}
          </>
        )}

        {/* ── STEP 3: Service Facility ── */}
        {step === 3 && (
          <>
            <h2 style={{ color: COLORS.white, fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Select Service Facility</h2>
            <p style={{ color: COLORS.gray, fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>Where would you like the repair to be performed? We will contact them to coordinate your claim.</p>

            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
              {FACILITIES.map(facility => (
                <button key={facility} onClick={() => { update("facility", facility); if (facility !== "Other — I will specify") update("facilityOther", ""); }}
                  style={{
                    background: claim.facility === facility ? `${COLORS.gold}22` : COLORS.navyLight,
                    border: `1px solid ${claim.facility === facility ? COLORS.gold : "#2A4A6B"}`,
                    borderRadius: 10, padding: "14px 16px", cursor: "pointer",
                    textAlign: "left", color: claim.facility === facility ? COLORS.gold : COLORS.white,
                    fontSize: 15, fontFamily: "'Georgia', serif", transition: "all 0.15s",
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                  }}>
                  {facility}
                  {claim.facility === facility && <span style={{ fontSize: 16 }}>✓</span>}
                </button>
              ))}
            </div>

            {claim.facility === "Other — I will specify" && (
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.gray, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8 }}>
                  Facility Name & Location <span style={{ color: COLORS.gold }}>*</span>
                </label>
                <input
                  placeholder="e.g. Bob's Tire Shop, 123 Main St, Houston TX"
                  value={claim.facilityOther || ""}
                  onChange={e => update("facilityOther", e.target.value)}
                  style={{ width: "100%", background: COLORS.navyLight, border: `1px solid #2A4A6B`, borderRadius: 10, padding: "13px 16px", color: COLORS.white, fontSize: 15, fontFamily: "'Georgia', serif", outline: "none", boxSizing: "border-box" }}
                />
              </div>
            )}

            <button onClick={() => setStep(4)}
              disabled={!claim.facility || (claim.facility === "Other — I will specify" && !claim.facilityOther)}
              style={{ width: "100%", padding: "17px", borderRadius: 12, border: "none", background: (claim.facility && (claim.facility !== "Other — I will specify" || claim.facilityOther)) ? COLORS.gold : COLORS.navyLight, color: (claim.facility && (claim.facility !== "Other — I will specify" || claim.facilityOther)) ? COLORS.navy : COLORS.gray, fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "'Georgia', serif", transition: "all 0.2s" }}>
              Continue — Review & Submit →
            </button>
          </>
        )}

        {/* ── STEP 4: Submit ── */}
        {step === 4 && (
          <>
            <h2 style={{ color: COLORS.white, fontSize: 22, fontWeight: 700, marginBottom: 6 }}>Review & Submit</h2>
            <p style={{ color: COLORS.gray, fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>Review your claim details then choose how to submit.</p>

            {/* Summary card */}
            <div style={{ background: COLORS.navyLight, borderRadius: 14, padding: 20, marginBottom: 28 }}>
              <div style={{ fontSize: 11, color: COLORS.gold, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, marginBottom: 14 }}>Claim Details</div>
              {[
                ["Tire", TIRES.find(t => t.key === claim.tire)?.label],
                ["Issue", claim.issueType],
                ["Description", claim.description || "—"],
                ["Service Facility", claim.facility === "Other — I will specify" ? claim.facilityOther : claim.facility],
              ].map(([label, value]) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid #2A4A6B`, gap: 12 }}>
                  <span style={{ color: COLORS.gray, fontSize: 13, flexShrink: 0 }}>{label}</span>
                  <span style={{ color: COLORS.white, fontSize: 13, fontWeight: 600, textAlign: "right" }}>{value}</span>
                </div>
              ))}
              {claim.photo && (
                <div style={{ paddingTop: 12 }}>
                  <div style={{ fontSize: 12, color: COLORS.gray, marginBottom: 8 }}>Photo</div>
                  <img src={claim.photo} alt="Tire" style={{ width: "100%", height: 140, objectFit: "cover", borderRadius: 8 }} />
                </div>
              )}
            </div>

            {/* Submit options */}
            <div style={{ fontSize: 11, color: COLORS.gold, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, marginBottom: 14 }}>How would you like to submit?</div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
              {/* Option A — Submit directly */}
              <button onClick={() => {
                const tire = TIRES.find(t => t.key === claim.tire)?.label || "";
                const facility = claim.facility === "Other — I will specify" ? claim.facilityOther : claim.facility;
                const vehicle = [enrollment.year, enrollment.make, enrollment.model, enrollment.trim].filter(Boolean).join(" ");
                const customer = [enrollment.firstName, enrollment.lastName].filter(Boolean).join(" ");
                const subject = encodeURIComponent(`EnSure Tire Claim — ${claimRef}`);
                const body = encodeURIComponent(
                  `NEW CLAIM SUBMISSION\n` +
                  `Reference: ${claimRef}\n` +
                  `Date: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}\n\n` +
                  `CUSTOMER\n` +
                  `Name: ${customer || "—"}\n` +
                  `Phone: ${enrollment.phone || "—"}\n` +
                  `Email: ${enrollment.email || "—"}\n\n` +
                  `VEHICLE\n` +
                  `${vehicle || "—"}\n` +
                  `VIN: ${enrollment.vin || "—"}\n` +
                  `Color: ${enrollment.color || "—"}\n` +
                  `Mileage: ${enrollment.mileage || "—"}\n\n` +
                  `CLAIM DETAILS\n` +
                  `Tire: ${tire}\n` +
                  `Issue: ${claim.issueType || "—"}\n` +
                  `Description: ${claim.description || "—"}\n` +
                  `Requested Facility: ${facility || "—"}\n\n` +
                  `Installation Dealer: ${enrollment.dealer || "—"}\n` +
                  `Install Date: ${enrollment.installDate || "—"}\n`
                );
                window.open(`mailto:claims@ensuretire.com?subject=${subject}&body=${body}`);
                setShareMode(false);
                setSubmitted(true);
              }}
                style={{ background: COLORS.gold, border: "none", borderRadius: 12, padding: "18px 20px", cursor: "pointer", textAlign: "left", display: "flex", gap: 14, alignItems: "center" }}>
                <span style={{ fontSize: 26 }}>📨</span>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.navy, fontFamily: "'Georgia', serif" }}>Submit Claim Directly</div>
                  <div style={{ fontSize: 13, color: COLORS.navyMid, marginTop: 3 }}>Send your claim to EnSure Tire now. We'll follow up within 2 business days.</div>
                </div>
              </button>

              {/* Option B — Share link */}
              <button onClick={() => setShareMode(s => !s)}
                style={{ background: COLORS.navyLight, border: `1px solid ${shareMode ? COLORS.gold : "#2A4A6B"}`, borderRadius: 12, padding: "18px 20px", cursor: "pointer", textAlign: "left", display: "flex", gap: 14, alignItems: "center" }}>
                <span style={{ fontSize: 26 }}>🔗</span>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.white, fontFamily: "'Georgia', serif" }}>Share Link with Service Facility</div>
                  <div style={{ fontSize: 13, color: COLORS.gray, marginTop: 3 }}>Generate a link the service advisor can open to complete and submit the claim.</div>
                </div>
              </button>
            </div>

            {shareMode && (
              <div style={{ background: COLORS.navyLight, borderRadius: 12, padding: 20, marginBottom: 24, borderLeft: `3px solid ${COLORS.gold}` }}>
                <div style={{ fontSize: 12, color: COLORS.gold, letterSpacing: 1.5, textTransform: "uppercase", fontWeight: 700, marginBottom: 16 }}>Send Claim to Service Facility</div>

                {/* Full claim summary preview */}
                <div style={{ background: "#0B1929", borderRadius: 10, padding: 16, marginBottom: 16, fontSize: 12, color: COLORS.gray, lineHeight: 1.8 }}>
                  <div style={{ color: COLORS.gold, fontWeight: 700, marginBottom: 8, fontSize: 13 }}>Email will include:</div>
                  {enrollment.firstName && (
                    <div><span style={{ color: COLORS.offWhite }}>Customer:</span> {enrollment.firstName} {enrollment.lastName} · {enrollment.phone}</div>
                  )}
                  {enrollment.year && (
                    <div><span style={{ color: COLORS.offWhite }}>Vehicle:</span> {enrollment.year} {enrollment.make} {enrollment.model} {enrollment.trim || ""} · {enrollment.color || ""}</div>
                  )}
                  {enrollment.vin && (
                    <div><span style={{ color: COLORS.offWhite }}>VIN:</span> {enrollment.vin}</div>
                  )}
                  {enrollment.mileage && (
                    <div><span style={{ color: COLORS.offWhite }}>Mileage:</span> {enrollment.mileage}</div>
                  )}
                  <div style={{ borderTop: `1px solid #1A3450`, margin: "10px 0" }} />
                  <div><span style={{ color: COLORS.offWhite }}>Tire:</span> {TIRES.find(t => t.key === claim.tire)?.label}</div>
                  <div><span style={{ color: COLORS.offWhite }}>Issue:</span> {claim.issueType}</div>
                  {claim.description && <div><span style={{ color: COLORS.offWhite }}>Description:</span> {claim.description}</div>}
                  <div><span style={{ color: COLORS.offWhite }}>Requested Facility:</span> {claim.facility === "Other — I will specify" ? claim.facilityOther : claim.facility}</div>
                  <div style={{ borderTop: `1px solid #1A3450`, margin: "10px 0" }} />
                  <div style={{ color: COLORS.gray, fontSize: 11 }}>+ Tire damage photo attached · Shareable claim link included</div>
                </div>

                {emailSent ? (
                  <div style={{ textAlign: "center", padding: "16px 0" }}>
                    <div style={{ fontSize: 28, marginBottom: 8 }}>✅</div>
                    <div style={{ color: COLORS.white, fontWeight: 700, marginBottom: 4 }}>Sent to {shareEmail}</div>
                    <div style={{ color: COLORS.gray, fontSize: 13 }}>The service facility has everything they need to process your claim.</div>
                    <button onClick={() => { setEmailSent(false); setShareEmail(""); }}
                      style={{ marginTop: 14, background: "none", border: `1px solid #2A4A6B`, borderRadius: 8, color: COLORS.gray, padding: "8px 16px", cursor: "pointer", fontSize: 13, fontFamily: "'Georgia', serif" }}>
                      Send to another address
                    </button>
                  </div>
                ) : (
                  <>
                    <div style={{ marginBottom: 12 }}>
                      <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: COLORS.gray, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8 }}>
                        Service Facility Email Address <span style={{ color: COLORS.gold }}>*</span>
                      </label>
                      <input
                        type="text"
                        inputMode="email"
                        autoCapitalize="none"
                        autoCorrect="off"
                        placeholder="serviceadvisor@dealership.com"
                        value={shareEmail}
                        onChange={e => setShareEmail(e.target.value)}
                        style={{ width: "100%", background: "#0B1929", border: `1px solid ${shareEmail.trim() ? COLORS.gold : "#2A4A6B"}`, borderRadius: 8, padding: "13px 14px", color: COLORS.white, fontSize: 15, fontFamily: "'Georgia', serif", outline: "none", boxSizing: "border-box", WebkitAppearance: "none" }}
                      />
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        onClick={() => navigator.clipboard?.writeText(shareLink)}
                        style={{ flex: 1, background: COLORS.navyMid, border: `1px solid #2A4A6B`, borderRadius: 8, padding: "13px", color: COLORS.white, fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "'Georgia', serif" }}>
                        Copy Link
                      </button>
                      <button
                        onClick={() => { if (shareEmail.trim()) setEmailSent(true); }}
                        style={{ flex: 2, background: shareEmail.trim() ? COLORS.gold : "#2A4A6B", border: "none", borderRadius: 8, padding: "13px", color: shareEmail.trim() ? COLORS.navy : COLORS.gray, fontWeight: 700, fontSize: 14, cursor: shareEmail.trim() ? "pointer" : "default", fontFamily: "'Georgia', serif", transition: "all 0.2s" }}>
                        Send to Facility →
                      </button>
                    </div>
                    <div style={{ color: COLORS.gray, fontSize: 12, marginTop: 12, lineHeight: 1.6 }}>
                      The service advisor will receive all customer info, vehicle details, the claim description, the damage photo, and a link to complete the claim on their end.
                    </div>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ── Static Pages (Contact & About only) ──────────────────────────────────────
function StaticPage({ page, onBack }) {
  const content = {
    contact: {
      title: "Contact Us",
      icon: "✉",
      sections: [
        { heading: "Claims & Support", body: "claims@ensuretire.com\n1-800-ENSURE-1\nMonday – Friday  8am – 6pm CST" },
        { heading: "Dealer Inquiries", body: "dealers@ensuretire.com\nFor service advisors, dealer onboarding, and program questions." },
        { heading: "General Inquiries", body: "info@ensuretire.com\nFor all other questions about the EnSure Tire Protection Program." },
        { heading: "Mailing Address", body: "EnSure Tire Protection\n[Address to be confirmed]\nCypress, TX" },
      ]
    },
    about: {
      title: "About EnSure Tire",
      icon: "ℹ",
      sections: [
        { heading: "What Is EnSure Tire?", body: "EnSure Tire is a professional-grade automotive tire sealant protection program designed for vehicle owners who want the peace of mind that comes with knowing their tires are protected from the moment they leave the service bay." },
        { heading: "How It Works", body: "Our product is applied through the valve stem and creates a continuous protective barrier inside the tire. In the event of a puncture, the sealant immediately migrates to the breach and seals it — keeping you moving without a roadside emergency." },
        { heading: "Why EnSure?", body: "EnSure Tire is distributed exclusively through certified dealer partners and installed by trained service professionals. Every enrolled vehicle is documented with tire condition photos at time of installation — creating a clear, fair baseline for any future claims." },
        { heading: "Our Commitment", body: "We believe tire protection should be simple, documented, and trustworthy. Every enrollment, every photo, every disclosure — recorded and available to you at any time." },
      ]
    },
  };
  const c = content[page];
  return (
    <div style={{ padding: 24 }}>
      <button onClick={onBack} style={{ background: "none", border: "none", color: COLORS.gold, cursor: "pointer", fontSize: 14, marginBottom: 24, display: "flex", alignItems: "center", gap: 6, padding: 0 }}>
        ← Back
      </button>
      <div style={{ fontSize: 32, marginBottom: 8 }}>{c.icon}</div>
      <h1 style={{ color: COLORS.white, fontSize: 26, fontWeight: 700, marginBottom: 32, lineHeight: 1.3 }}>{c.title}</h1>
      {c.sections.map((s, i) => (
        <div key={i} style={{ marginBottom: 28 }}>
          <div style={{ color: COLORS.gold, fontSize: 13, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>{s.heading}</div>
          <div style={{ color: COLORS.offWhite, fontSize: 15, lineHeight: 1.8, whiteSpace: "pre-line" }}>{s.body}</div>
          {i < c.sections.length - 1 && <div style={{ borderBottom: `1px solid ${COLORS.navyLight}`, marginTop: 24 }} />}
        </div>
      ))}
    </div>
  );
}

// ── Form Components ───────────────────────────────────────────────────────────
function Field({ label, required, children, hint }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: COLORS.gray, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 8 }}>
        {label}{required && <span style={{ color: COLORS.gold, marginLeft: 3 }}>*</span>}
      </label>
      {children}
      {hint && <div style={{ fontSize: 12, color: COLORS.gray, marginTop: 5, lineHeight: 1.5 }}>{hint}</div>}
    </div>
  );
}

const inputStyle = {
  width: "100%",
  background: COLORS.navyLight,
  border: `1px solid #2A4A6B`,
  borderRadius: 10,
  padding: "13px 16px",
  color: COLORS.white,
  fontSize: 15,
  fontFamily: "'Georgia', serif",
  outline: "none",
  boxSizing: "border-box",
};

const selectStyle = { ...inputStyle, appearance: "none" };

function Input(props) {
  return <input style={inputStyle} {...props} />;
}

function Select({ children, ...props }) {
  return (
    <div style={{ position: "relative" }}>
      <select style={selectStyle} {...props}>{children}</select>
      <span style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", color: COLORS.gray, pointerEvents: "none" }}>▾</span>
    </div>
  );
}

function Checkbox({ checked, onChange, children }) {
  return (
    <div onClick={() => onChange(!checked)}
      style={{ display: "flex", gap: 14, padding: "16px", background: COLORS.navyLight, borderRadius: 10, cursor: "pointer", border: `1px solid ${checked ? COLORS.gold : "#2A4A6B"}`, alignItems: "flex-start", marginBottom: 12 }}>
      <div style={{
        width: 22, height: 22, borderRadius: 6, border: `2px solid ${checked ? COLORS.gold : COLORS.gray}`,
        background: checked ? COLORS.gold : "transparent", flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center", marginTop: 1,
        transition: "all 0.15s",
      }}>
        {checked && <span style={{ color: COLORS.navy, fontSize: 13, fontWeight: 900 }}>✓</span>}
      </div>
      <div style={{ color: COLORS.offWhite, fontSize: 14, lineHeight: 1.7 }}>{children}</div>
    </div>
  );
}

// ── Progress Bar ──────────────────────────────────────────────────────────────
function ProgressBar({ step, total }) {
  return (
    <div style={{ padding: "12px 20px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        {["Enrollment", "Disclosures", "Tire Photos"].map((label, i) => (
          <div key={i} style={{ textAlign: "center", flex: 1 }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%", margin: "0 auto 4px",
              background: i < step ? COLORS.gold : i === step - 1 ? COLORS.gold : COLORS.navyLight,
              border: `2px solid ${i < step ? COLORS.gold : i === step - 1 ? COLORS.goldLight : "#2A4A6B"}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 12, fontWeight: 700,
              color: i <= step - 1 ? COLORS.navy : COLORS.gray,
              transition: "all 0.3s",
            }}>
              {i < step - 1 ? "✓" : i + 1}
            </div>
            <div style={{ fontSize: 10, color: i === step - 1 ? COLORS.gold : COLORS.gray, letterSpacing: 0.5, textTransform: "uppercase" }}>{label}</div>
          </div>
        ))}
      </div>
      <div style={{ height: 3, background: COLORS.navyLight, borderRadius: 2, marginTop: 8 }}>
        <div style={{ height: "100%", background: COLORS.gold, borderRadius: 2, width: `${((step - 1) / (total - 1)) * 100}%`, transition: "width 0.4s ease" }} />
      </div>
    </div>
  );
}

// ── Page 1: Enrollment ────────────────────────────────────────────────────────
const POPULAR_BY_MAKE = {
  Acura: ["MDX","RDX","TLX"],
  Audi: ["A3","A4","A5","Q3","Q5","Q7","Q8"],
  BMW: ["3 Series","5 Series","X3","X5","X7"],
  Buick: ["Enclave","Encore GX","Envision"],
  Cadillac: ["CT5","Escalade","XT5","XT6"],
  Chevrolet: ["Colorado","Equinox","Silverado 1500","Suburban","Tahoe","Traverse","Trax"],
  Chrysler: ["300","Pacifica"],
  Dodge: ["Challenger","Charger","Durango"],
  Ford: ["Bronco","Escape","Expedition","Explorer","F-150","Maverick","Mustang","Ranger"],
  Genesis: ["GV70","GV80"],
  GMC: ["Acadia","Canyon","Sierra 1500","Terrain","Yukon"],
  Honda: ["Accord","Civic","CR-V","Odyssey","Pilot","Ridgeline"],
  Hyundai: ["Elantra","Palisade","Santa Fe","Sonata","Tucson"],
  Infiniti: ["Q50","QX60","QX80"],
  Jeep: ["Grand Cherokee","Wrangler","Gladiator","Compass"],
  Kia: ["Carnival","Sorento","Sportage","Telluride"],
  Lexus: ["ES","GX","NX","RX"],
  Lincoln: ["Aviator","Corsair","Nautilus","Navigator"],
  Mazda: ["CX-5","CX-50","CX-90","Mazda3"],
  "Mercedes-Benz": ["C-Class","E-Class","GLC","GLE","GLS","S-Class"],
  Mitsubishi: ["Outlander","Outlander Sport","Eclipse Cross"],
  Nissan: ["Altima","Frontier","Murano","Pathfinder","Rogue","Sentra","Titan"],
  Ram: ["1500","2500","3500","ProMaster"],
  Subaru: ["Crosstrek","Forester","Outback","Impreza"],
  Tesla: ["Model 3","Model Y","Model S","Model X"],
  Toyota: ["Camry","Corolla","Highlander","RAV4","Sequoia","Tacoma","Tundra","4Runner"],
  Volkswagen: ["Atlas","Jetta","Tiguan","ID.4"],
  Volvo: ["XC40","XC60","XC90"],
  Other: [],
};

const MODELS_BY_MAKE = {
  Acura: ["ILX","Integra","MDX","MDX Sport Hybrid","NSX","RDX","RLX","TLX","ZDX"],
  Audi: ["A3","A3 Sportback","A4","A4 Allroad","A5","A5 Sportback","A6","A6 Allroad","A7","A8","e-tron","e-tron GT","e-tron S","Q3","Q4 e-tron","Q5","Q5 Sportback","Q6 e-tron","Q7","Q8","Q8 e-tron","R8","RS3","RS4","RS5","RS6","RS7","RS e-tron GT","S3","S4","S5","S6","S7","S8","SQ5","SQ7","SQ8","TT","TT RS","TTS"],
  BMW: ["1 Series","2 Series","3 Series","4 Series","5 Series","6 Series","7 Series","8 Series","i3","i4","i5","i7","iX","iX1","iX3","M2","M3","M4","M5","M8","X1","X2","X3","X3 M","X4","X4 M","X5","X5 M","X6","X6 M","X7","XM","Z4"],
  Buick: ["Enclave","Encore","Encore GX","Envision","Envista","LaCrosse","Verano"],
  Cadillac: ["ATS","CT4","CT4-V","CT5","CT5-V","CT6","Escalade","Escalade ESV","Escalade IQ","Lyriq","XT4","XT5","XT6"],
  Chevrolet: ["Blazer","Blazer EV","Bolt EUV","Bolt EV","Camaro","Colorado","Corvette","Equinox","Equinox EV","Express 1500","Express 2500","Express 3500","Malibu","Silverado 1500","Silverado 2500HD","Silverado 3500HD","Silverado EV","Sonic","Spark","Suburban","Tahoe","TrailBlazer","Traverse","Trax"],
  Chrysler: ["300","Pacifica","Pacifica Hybrid","Voyager"],
  Dodge: ["Challenger","Charger","Charger Daytona","Durango","Hornet","Ram 1500"],
  Ford: ["Bronco","Bronco Sport","E-Series Cutaway","E-Series Van","EcoSport","Edge","Escape","Escape Hybrid","Escape PHEV","Expedition","Expedition MAX","Explorer","Explorer Hybrid","F-150","F-150 Lightning","F-150 Raptor","F-250 Super Duty","F-350 Super Duty","F-450 Super Duty","F-550 Super Duty","Maverick","Mustang","Mustang Dark Horse","Mustang GT","Mustang Mach-E","Ranger","Super Duty","Transit","Transit Connect","Transit Courier"],
  Genesis: ["G70","G80","G80 Electrified","G90","GV60","GV70","GV70 Electrified","GV80"],
  GMC: ["Acadia","Canyon","Envoy","Hummer EV","Hummer EV SUV","Jimmy","Safari","Sierra 1500","Sierra 1500 AT4X","Sierra 2500HD","Sierra 3500HD","Terrain","Yukon","Yukon XL"],
  Honda: ["Accord","Accord Hybrid","Civic","Civic Hatchback","Civic Si","Civic Type R","CR-V","CR-V Hybrid","HR-V","Odyssey","Passport","Pilot","Pilot TrailSport","Prologue","Ridgeline"],
  Hyundai: ["Accent","Elantra","Elantra HEV","Elantra N","Ioniq 5","Ioniq 5 N","Ioniq 6","Ioniq 9","Kona","Kona Electric","Nexo","Palisade","Santa Cruz","Santa Fe","Santa Fe HEV","Santa Fe PHEV","Sonata","Sonata HEV","Tucson","Tucson HEV","Tucson PHEV","Venue"],
  Infiniti: ["Q50","Q60","QX50","QX55","QX60","QX80"],
  Jeep: ["Cherokee","Compass","Gladiator","Grand Cherokee","Grand Cherokee 4xe","Grand Cherokee L","Grand Wagoneer","Grand Wagoneer L","Renegade","Wagoneer","Wagoneer L","Wrangler","Wrangler 4xe","Wrangler Unlimited"],
  Kia: ["Carnival","EV6","EV6 GT","EV9","Forte","K5","K8","Niro","Niro EV","Niro PHEV","Seltos","Sorento","Sorento HEV","Sorento PHEV","Soul","Sportage","Sportage HEV","Sportage PHEV","Stinger","Telluride"],
  Lexus: ["ES","ES Hybrid","GS","GS F","GX","IS","IS 500","LC","LC 500h","LS","LS 500h","LX","NX","NX Hybrid","NX PHEV","RC","RC F","RX","RX Hybrid","RX PHEV","TX","TX Hybrid","TX PHEV","UX","UX Hybrid"],
  Lincoln: ["Aviator","Aviator PHEV","Corsair","Corsair PHEV","Nautilus","Navigator","Navigator L"],
  Mazda: ["CX-30","CX-5","CX-50","CX-70","CX-70 PHEV","CX-90","CX-90 PHEV","Mazda3","Mazda3 Hatchback","Mazda6","MX-30","MX-5 Miata","MX-5 Miata RF"],
  "Mercedes-Benz": ["A-Class","AMG GT","C-Class","C-Class Coupe","CLA","CLE","E-Class","E-Class Wagon","EQA","EQB","EQE","EQE SUV","EQS","EQS SUV","G-Class","GLA","GLB","GLC","GLC Coupe","GLE","GLE Coupe","GLS","S-Class","SL","SLC","Sprinter"],
  Mitsubishi: ["Eclipse Cross","Eclipse Cross PHEV","Galant","Mirage","Mirage G4","Outlander","Outlander PHEV","Outlander Sport"],
  Nissan: ["Altima","Ariya","Armada","Frontier","GT-R","Kicks","Leaf","Maxima","Murano","Pathfinder","Rogue","Rogue Sport","Sentra","Titan","Titan XD","Versa","Z"],
  Ram: ["1500","1500 Classic","1500 RHO","1500 TRX","2500","3500","4500 Chassis","5500 Chassis","ProMaster","ProMaster City","ProMaster Van"],
  Subaru: ["Ascent","BRZ","Crosstrek","Crosstrek Hybrid","Forester","Forester Wilderness","Impreza","Legacy","Outback","Outback Wilderness","Solterra","WRX","WRX STI"],
  Tesla: ["Cybertruck","Model 3","Model S","Model X","Model Y","Roadster"],
  Toyota: ["4Runner","bZ4X","Camry","Camry Hybrid","Corolla","Corolla Cross","Corolla Cross Hybrid","Corolla Hatchback","Crown","Crown Hybrid","GR86","GR Corolla","GR Supra","Highlander","Highlander Hybrid","Land Cruiser","Mirai","Prius","Prius PHEV","Prius Prime","RAV4","RAV4 Hybrid","RAV4 PHEV","RAV4 Prime","Sequoia","Sequoia Hybrid","Sienna","Sienna Hybrid","Tacoma","Tundra","Tundra Hybrid","Venza","Venza Hybrid"],
  Volkswagen: ["Arteon","Atlas","Atlas Cross Sport","Golf","Golf GTI","Golf R","Golf SportWagen","ID.4","ID.4 AWD","ID.Buzz","Jetta","Jetta GLI","Passat","Taos","Tiguan"],
  Volvo: ["C40 Recharge","EX30","EX40","EX90","S60","S60 Recharge","S90","S90 Recharge","V60","V60 Cross Country","V90","V90 Cross Country","XC40","XC40 Recharge","XC60","XC60 Recharge","XC90","XC90 Recharge"],
  Other: [],
};

const DEMO_DATA = {
  firstName: "James", lastName: "Carter", phone: "(713) 555-0182", email: "james.carter@email.com",
  address: "4521 Westheimer Rd", city: "Houston", state: "TX", zip: "77056",
  year: "2023", make: "Toyota", model: "Camry", trim: "XSE", color: "Midnight Black",
  vin: "4T1BZ1HK5NU123456", mileage: "18400",
  annualMileage: "10,000 – 15,000 miles", drivingConditions: "Mixed highway and city", load: "Driver only",
  installLocationType: "dealership", dealer: "Gulf Coast Toyota", installOtherName: "",
  servicedHere: "yes", installDate: "2026-02-21", oilChangeFrequency: "5000",
};

function EnrollmentPage({ data, onChange, onNext }) {
  const YEARS = Array.from({ length: 32 }, (_, i) => 2027 - i);
  const MAKES = Object.keys(MODELS_BY_MAKE);
  const CONDITIONS = ["Mostly highway", "Mixed highway and city", "Mostly city streets", "Rural / unpaved roads", "Extreme weather conditions"];
  const update = (k, v) => onChange({ ...data, [k]: v });
  const models = MODELS_BY_MAKE[data.make] || [];

  const sectionHead = (title) => (
    <div style={{ borderBottom: `1px solid ${COLORS.navyLight}`, paddingBottom: 8, marginBottom: 20, marginTop: 8 }}>
      <span style={{ fontSize: 11, letterSpacing: 3, color: COLORS.gold, textTransform: "uppercase", fontWeight: 700 }}>{title}</span>
    </div>
  );

  const canProceed = data.firstName && data.lastName && data.phone && data.email && data.year && data.make && data.model
    && data.installLocationType && data.dealer && data.servicedHere
    && (data.installLocationType !== "other" || data.installOtherName)
    && (data.servicedHere === "yes" || (data.servicedHere === "no" && data.servicedElsewhere));

  return (
    <div style={{ padding: "20px 24px 100px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
        <h2 style={{ color: COLORS.white, fontSize: 22, fontWeight: 700, margin: 0 }}>Product Enrollment</h2>
        <button onClick={() => onChange(DEMO_DATA)}
          style={{ background: COLORS.navyLight, border: `1px solid ${COLORS.gold}`, borderRadius: 8, color: COLORS.gold, fontSize: 12, padding: "6px 12px", cursor: "pointer", fontFamily: "'Georgia', serif", whiteSpace: "nowrap", flexShrink: 0 }}>
          Fill Demo
        </button>
      </div>
      <p style={{ color: COLORS.gray, fontSize: 14, marginBottom: 28, lineHeight: 1.6 }}>Register your vehicle for EnSure Tire protection. All fields marked with <span style={{ color: COLORS.gold }}>*</span> are required.</p>

      {sectionHead("Customer Profile")}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="First Name" required>
          <Input placeholder="John" value={data.firstName || ""} onChange={e => update("firstName", e.target.value)} />
        </Field>
        <Field label="Last Name" required>
          <Input placeholder="Smith" value={data.lastName || ""} onChange={e => update("lastName", e.target.value)} />
        </Field>
      </div>
      <Field label="Phone Number" required>
        <Input placeholder="(555) 000-0000" type="tel" value={data.phone || ""} onChange={e => update("phone", e.target.value)} />
      </Field>
      <Field label="Email Address" required>
        <Input placeholder="john@example.com" type="email" value={data.email || ""} onChange={e => update("email", e.target.value)} />
      </Field>
      <Field label="Street Address">
        <Input placeholder="123 Main Street" value={data.address || ""} onChange={e => update("address", e.target.value)} />
      </Field>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Field label="City">
          <Input placeholder="City" value={data.city || ""} onChange={e => update("city", e.target.value)} />
        </Field>
        <Field label="State">
          <Input placeholder="TX" maxLength={2} value={data.state || ""} onChange={e => update("state", e.target.value.toUpperCase())} />
        </Field>
      </div>
      <Field label="ZIP Code">
        <Input placeholder="77433" maxLength={10} value={data.zip || ""} onChange={e => update("zip", e.target.value)} />
      </Field>

      {sectionHead("Vehicle Information")}
      <Field label="Year" required>
        <Select value={data.year || ""} onChange={e => update("year", e.target.value)}>
          <option value="">Select Year</option>
          {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
        </Select>
      </Field>
      <Field label="Make" required>
        <Select value={data.make || ""} onChange={e => { update("make", e.target.value); update("model", ""); }}>
          <option value="">Select Make</option>
          {MAKES.map(m => <option key={m} value={m}>{m}</option>)}
        </Select>
      </Field>
      <Field label="Model" required>
        {data.make === "Other" || !data.make ? (
          <Input placeholder="Enter model" value={data.model || ""} onChange={e => update("model", e.target.value)} />
        ) : (
          <Select value={data.model || ""} onChange={e => update("model", e.target.value)}>
            <option value="">Select Model</option>
            {(POPULAR_BY_MAKE[data.make] || []).length > 0 && (
              <optgroup label="── Popular Models ──">
                {(POPULAR_BY_MAKE[data.make] || []).map(m => (
                  <option key={"pop-" + m} value={m}>{m}</option>
                ))}
              </optgroup>
            )}
            <optgroup label="── All Models ──">
              {models.filter(m => !(POPULAR_BY_MAKE[data.make] || []).includes(m)).map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </optgroup>
          </Select>
        )}
      </Field>
      <Field label="Trim">
        <Input placeholder="e.g. LE, XLT, Sport" value={data.trim || ""} onChange={e => update("trim", e.target.value)} />
      </Field>
      <Field label="Color">
        <Input placeholder="e.g. Pearl White" value={data.color || ""} onChange={e => update("color", e.target.value)} />
      </Field>
      <Field label="VIN" hint="17-character Vehicle Identification Number — found on driver's side dashboard or door jamb">
        <Input placeholder="1HGCM82633A004352" maxLength={17} value={data.vin || ""} onChange={e => update("vin", e.target.value.toUpperCase())} />
      </Field>
      <Field label="Current Mileage">
        <Input placeholder="e.g. 24500" type="number" value={data.mileage || ""} onChange={e => update("mileage", e.target.value)} />
      </Field>

      {sectionHead("Driving Habits")}
      <Field label="Annual Mileage (approximate)">
        <Select value={data.annualMileage || ""} onChange={e => update("annualMileage", e.target.value)}>
          <option value="">Select Range</option>
          <option>Under 5,000 miles</option>
          <option>5,000 – 10,000 miles</option>
          <option>10,000 – 15,000 miles</option>
          <option>15,000 – 20,000 miles</option>
          <option>Over 20,000 miles</option>
        </Select>
      </Field>
      <Field label="Primary Driving Conditions">
        <Select value={data.drivingConditions || ""} onChange={e => update("drivingConditions", e.target.value)}>
          <option value="">Select Conditions</option>
          {CONDITIONS.map(c => <option key={c}>{c}</option>)}
        </Select>
      </Field>
      <Field label="Typical Load">
        <Select value={data.load || ""} onChange={e => update("load", e.target.value)}>
          <option value="">Select Typical Load</option>
          <option>Driver only</option>
          <option>Driver + 1–2 passengers</option>
          <option>Full passenger load</option>
          <option>Frequent cargo / hauling</option>
          <option>Towing</option>
        </Select>
      </Field>

      {sectionHead("Vehicle Service Information")}
      <Field label="Installation Location" required>
        <Select value={data.installLocationType || ""} onChange={e => { update("installLocationType", e.target.value); update("dealer", ""); update("installOtherName", ""); update("servicedElsewhere", ""); }}>
          <option value="">Select Location Type</option>
          <option value="dealership">Installed at a dealership</option>
          <option value="other">Other</option>
        </Select>
      </Field>
      {data.installLocationType === "other" && (
        <Field label="Type of Location" required hint="e.g. tire shop, quick lube, independent mechanic">
          <Input
            placeholder="e.g. Discount Tire, Firestone, independent shop"
            value={data.installOtherName || ""}
            onChange={e => update("installOtherName", e.target.value)}
          />
        </Field>
      )}
      {data.installLocationType && (
        <Field label={data.installLocationType === "dealership" ? "Dealership Name" : "Location Name"} required>
          <Input
            placeholder={data.installLocationType === "dealership" ? "e.g. Smith Toyota" : "e.g. Quick Lube on Main St"}
            value={data.dealer || ""}
            onChange={e => update("dealer", e.target.value)}
          />
        </Field>
      )}
      {data.dealer && (
        <Field label="Will you be servicing your vehicle here?" required>
          <Select value={data.servicedHere || ""} onChange={e => { update("servicedHere", e.target.value); update("servicedElsewhere", ""); }}>
            <option value="">Select an option</option>
            <option value="yes">Yes, I will service it here</option>
            <option value="no">No, I will service it somewhere else</option>
          </Select>
        </Field>
      )}
      {data.servicedHere === "no" && (
        <Field label="Where will you be servicing your vehicle?" required hint="Please provide the name and location of your preferred service center">
          <Input
            placeholder="e.g. Jiffy Lube, 456 Oak Ave, Houston TX"
            value={data.servicedElsewhere || ""}
            onChange={e => update("servicedElsewhere", e.target.value)}
          />
        </Field>
      )}
      <Field label="Date of Installation">
        <Input type="date" value={data.installDate || ""} onChange={e => update("installDate", e.target.value)} />
      </Field>
      <Field label="Oil Change Frequency" hint="How often do you typically change your oil?">
        <Select value={data.oilChangeFrequency || ""} onChange={e => update("oilChangeFrequency", e.target.value)}>
          <option value="">Select Frequency</option>
          <option value="3000">Every 3,000 miles</option>
          <option value="5000">Every 5,000 miles</option>
          <option value="7500">Every 7,500 miles</option>
          <option value="10000">Every 10,000 miles</option>
          <option value="other">Other</option>
        </Select>
      </Field>

      <button onClick={onNext} disabled={!canProceed}
        style={{
          width: "100%", padding: "17px", borderRadius: 12, border: "none",
          background: canProceed ? COLORS.gold : COLORS.navyLight,
          color: canProceed ? COLORS.navy : COLORS.gray,
          fontSize: 16, fontWeight: 700, cursor: canProceed ? "pointer" : "not-allowed",
          fontFamily: "'Georgia', serif", letterSpacing: 0.5,
          transition: "all 0.2s", marginTop: 8,
        }}>
        Continue to Disclosures →
      </button>
      {!canProceed && <p style={{ color: COLORS.gray, fontSize: 12, textAlign: "center", marginTop: 10 }}>Please complete all required fields to continue</p>}
    </div>
  );
}

// ── Page 2: Disclosures ───────────────────────────────────────────────────────
function DisclosuresPage({ data, onChange, onNext, onBack }) {
  const update = (k, v) => onChange({ ...data, [k]: v });
  const canProceed = data.agreeSchedule && data.acknowledgeBalance && data.acknowledgeWeights;

  return (
    <div style={{ padding: "20px 24px 100px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: COLORS.gold, cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", gap: 6, padding: 0 }}>
          ← Back
        </button>
        <button onClick={() => onChange({ agreeSchedule: true, acknowledgeBalance: true, acknowledgeWeights: true })}
          style={{ background: COLORS.navyLight, border: `1px solid ${COLORS.gold}`, borderRadius: 8, color: COLORS.gold, fontSize: 12, padding: "6px 12px", cursor: "pointer", fontFamily: "'Georgia', serif" }}>
          Fill Demo
        </button>
      </div>
      <h2 style={{ color: COLORS.white, fontSize: 22, marginBottom: 6, fontWeight: 700, marginTop: 16 }}>Disclosures & Acknowledgments</h2>
      <p style={{ color: COLORS.gray, fontSize: 14, marginBottom: 28, lineHeight: 1.6 }}>Please read each statement carefully and check the box to confirm your agreement. All three are required to complete enrollment.</p>

      <div style={{ background: COLORS.navyLight, borderRadius: 12, padding: "14px 16px", marginBottom: 24, borderLeft: `3px solid ${COLORS.gold}` }}>
        <div style={{ fontSize: 11, color: COLORS.gold, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, marginBottom: 6 }}>Important</div>
        <div style={{ color: COLORS.offWhite, fontSize: 13, lineHeight: 1.7 }}>These acknowledgments are part of your enrollment agreement and are tied to your coverage. Please do not check any box unless you fully understand and agree to the statement.</div>
      </div>

      <Checkbox checked={!!data.agreeSchedule} onChange={v => update("agreeSchedule", v)}>
        <strong>Factory Maintenance Schedule Agreement</strong>
        <br /><br />
        I agree to follow the factory recommended maintenance schedule for my vehicle as specified in the owner's manual. I understand that failure to maintain the vehicle according to the manufacturer's recommended service intervals may affect my coverage under the EnSure Tire Protection Program.
      </Checkbox>

      <div style={{ borderBottom: `1px solid ${COLORS.navyLight}`, margin: "20px 0" }} />

      <div style={{ fontSize: 11, color: COLORS.gold, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, marginBottom: 14 }}>Tire Balance Acknowledgment</div>

      <Checkbox checked={!!data.acknowledgeBalance} onChange={v => update("acknowledgeBalance", v)}>
        <strong>Performance Impact of Rebalancing</strong>
        <br /><br />
        I acknowledge and understand that if a second tire balance service is performed on a tire that has been treated with EnSure Tire sealant, the balancing procedure will impact the performance of the product and <strong>may cause vibrations</strong>. I understand that any vibrations resulting from a rebalancing service on a treated tire are not a defect in the EnSure Tire product and are not the fault of the manufacturer or EnSure Tire Protection Program.
      </Checkbox>

      <Checkbox checked={!!data.acknowledgeWeights} onChange={v => update("acknowledgeWeights", v)}>
        <strong>Service Advisor Instruction — Tire Weights</strong>
        <br /><br />
        I acknowledge that I am responsible for informing any service advisor, tire technician, or dealer service department performing future service on my vehicle that <strong>tire weights must not be removed</strong> from any tire that has been treated with EnSure Tire sealant. I understand this is my responsibility as the vehicle owner and that removal of tire weights from treated tires may impact product performance.
      </Checkbox>

      <div style={{ borderTop: `1px solid ${COLORS.navyLight}`, paddingTop: 24, marginTop: 8 }}>
        <div style={{ fontSize: 12, color: COLORS.gray, lineHeight: 1.7, marginBottom: 24 }}>
          By proceeding, you confirm that you have read, understood, and agreed to all three statements above. Your name and date will be recorded as your electronic signature at time of submission.
        </div>
        <button onClick={onNext} disabled={!canProceed}
          style={{
            width: "100%", padding: "17px", borderRadius: 12, border: "none",
            background: canProceed ? COLORS.gold : COLORS.navyLight,
            color: canProceed ? COLORS.navy : COLORS.gray,
            fontSize: 16, fontWeight: 700, cursor: canProceed ? "pointer" : "not-allowed",
            fontFamily: "'Georgia', serif", transition: "all 0.2s",
          }}>
          Continue to Tire Photos →
        </button>
        {!canProceed && <p style={{ color: COLORS.gray, fontSize: 12, textAlign: "center", marginTop: 10 }}>All three acknowledgments are required to continue</p>}
      </div>
    </div>
  );
}

// ── Page 3: Tire Photos ───────────────────────────────────────────────────────
function TirePhotosPage({ data, onChange, onNext, onBack }) {
  const tires = [
    { key: "lf", label: "Left Front", position: "top-left" },
    { key: "rf", label: "Right Front", position: "top-right" },
    { key: "lr", label: "Left Rear", position: "bottom-left" },
    { key: "rr", label: "Right Rear", position: "bottom-right" },
  ];
  const fileRefs = useRef({});
  const update = (k, v) => onChange({ ...data, [k]: v });

  // Placeholder tire image — dark gray circle on navy background
  const PLACEHOLDER_TIRE = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#1A3450"/><circle cx="200" cy="150" r="110" fill="#0B1929" stroke="#2A4A6B" stroke-width="8"/><circle cx="200" cy="150" r="70" fill="#1A3450" stroke="#2A4A6B" stroke-width="4"/><circle cx="200" cy="150" r="20" fill="#C9A84C"/><text x="200" y="268" font-family="Georgia" font-size="14" fill="#8A9BB0" text-anchor="middle">Demo Tire Photo</text></svg>`);

  const fillDemo = () => {
    onChange({ ...data, lf: PLACEHOLDER_TIRE, rf: PLACEHOLDER_TIRE, lr: PLACEHOLDER_TIRE, rr: PLACEHOLDER_TIRE });
  };

  const handleFile = (key, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => update(key, e.target.result);
    reader.readAsDataURL(file);
  };

  const allUploaded = tires.every(t => data[t.key]);

  return (
    <div style={{ padding: "20px 24px 100px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: COLORS.gold, cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", gap: 6, padding: 0 }}>
          ← Back
        </button>
        <button onClick={fillDemo}
          style={{ background: COLORS.navyLight, border: `1px solid ${COLORS.gold}`, borderRadius: 8, color: COLORS.gold, fontSize: 12, padding: "6px 12px", cursor: "pointer", fontFamily: "'Georgia', serif" }}>
          Fill Demo
        </button>
      </div>
      <h2 style={{ color: COLORS.white, fontSize: 22, marginBottom: 6, fontWeight: 700 }}>Tire Documentation</h2>
      <p style={{ color: COLORS.gray, fontSize: 14, marginBottom: 8, lineHeight: 1.6 }}>Upload a clear photo of each tire. Photos establish the condition of your tires at time of enrollment and are required for coverage.</p>

      <div style={{ background: COLORS.navyLight, borderRadius: 12, padding: "12px 16px", marginBottom: 28, borderLeft: `3px solid ${COLORS.gold}` }}>
        <div style={{ color: COLORS.offWhite, fontSize: 13, lineHeight: 1.7 }}>
          <strong style={{ color: COLORS.gold }}>Photo tips:</strong> Stand at the side of the vehicle. Get the full tire in frame including the sidewall. Good lighting is important — avoid shadows. One photo per tire.
        </div>
      </div>

      {/* Car diagram */}
      <div style={{ background: COLORS.navyLight, borderRadius: 14, padding: 20, marginBottom: 28, position: "relative" }}>
        <div style={{ fontSize: 11, color: COLORS.gray, textTransform: "uppercase", letterSpacing: 2, textAlign: "center", marginBottom: 16 }}>Vehicle — Top View</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gridTemplateRows: "1fr auto 1fr", gap: 8, alignItems: "center" }}>
          {/* LF */}
          <div style={{ textAlign: "right" }}>
            <div style={{ display: "inline-block", width: 40, height: 60, background: data.lf ? "#1A7A4A22" : "#2A4A6B", border: `2px solid ${data.lf ? COLORS.green : "#3A6A9B"}`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: 18 }}>{data.lf ? "✓" : "○"}</span>
            </div>
          </div>
          <div />
          {/* RF */}
          <div>
            <div style={{ display: "inline-block", width: 40, height: 60, background: data.rf ? "#1A7A4A22" : "#2A4A6B", border: `2px solid ${data.rf ? COLORS.green : "#3A6A9B"}`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: 18 }}>{data.rf ? "✓" : "○"}</span>
            </div>
          </div>
          {/* Car body */}
          <div style={{ gridColumn: "1 / -1", textAlign: "center" }}>
            <div style={{ background: "#1A3450", borderRadius: 20, height: 80, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: 11, color: COLORS.gray, letterSpacing: 2 }}>VEHICLE</span>
            </div>
          </div>
          {/* LR */}
          <div style={{ textAlign: "right" }}>
            <div style={{ display: "inline-block", width: 40, height: 60, background: data.lr ? "#1A7A4A22" : "#2A4A6B", border: `2px solid ${data.lr ? COLORS.green : "#3A6A9B"}`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: 18 }}>{data.lr ? "✓" : "○"}</span>
            </div>
          </div>
          <div />
          {/* RR */}
          <div>
            <div style={{ display: "inline-block", width: 40, height: 60, background: data.rr ? "#1A7A4A22" : "#2A4A6B", border: `2px solid ${data.rr ? COLORS.green : "#3A6A9B"}`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: 18 }}>{data.rr ? "✓" : "○"}</span>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
          <span style={{ fontSize: 11, color: COLORS.gray }}>← Driver side</span>
          <span style={{ fontSize: 11, color: COLORS.gray }}>Passenger side →</span>
        </div>
      </div>

      {tires.map(tire => (
        <div key={tire.key} style={{ marginBottom: 16 }}>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            ref={el => fileRefs.current[tire.key] = el}
            style={{ display: "none" }}
            onChange={e => handleFile(tire.key, e.target.files[0])}
          />
          {data[tire.key] ? (
            <div style={{ borderRadius: 12, overflow: "hidden", position: "relative", border: `2px solid ${COLORS.green}` }}>
              <img src={data[tire.key]} alt={tire.label} style={{ width: "100%", height: 180, objectFit: "cover", display: "block" }} />
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, background: "linear-gradient(to bottom, rgba(11,25,41,0.8), transparent)", padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: COLORS.white, fontSize: 13, fontWeight: 700 }}>{tire.label}</span>
                <span style={{ background: COLORS.green, color: COLORS.white, fontSize: 11, padding: "3px 8px", borderRadius: 20, fontWeight: 700 }}>✓ Uploaded</span>
              </div>
              <button
                onClick={() => { update(tire.key, null); if (fileRefs.current[tire.key]) fileRefs.current[tire.key].value = ""; }}
                style={{ position: "absolute", bottom: 10, right: 10, background: "rgba(192,57,43,0.85)", border: "none", color: COLORS.white, borderRadius: 8, padding: "6px 12px", fontSize: 12, cursor: "pointer" }}>
                Retake
              </button>
            </div>
          ) : (
            <button onClick={() => fileRefs.current[tire.key]?.click()}
              style={{
                width: "100%", padding: "24px", background: COLORS.navyLight,
                border: `2px dashed #2A4A6B`, borderRadius: 12, cursor: "pointer",
                display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
              }}>
              <span style={{ fontSize: 28 }}>📷</span>
              <span style={{ color: COLORS.white, fontSize: 15, fontWeight: 600, fontFamily: "'Georgia', serif" }}>{tire.label} Tire</span>
              <span style={{ color: COLORS.gray, fontSize: 13 }}>Tap to take or upload photo</span>
            </button>
          )}
        </div>
      ))}

      <div style={{ marginTop: 24 }}>
        <button onClick={onNext} disabled={!allUploaded}
          style={{
            width: "100%", padding: "17px", borderRadius: 12, border: "none",
            background: allUploaded ? COLORS.gold : COLORS.navyLight,
            color: allUploaded ? COLORS.navy : COLORS.gray,
            fontSize: 16, fontWeight: 700, cursor: allUploaded ? "pointer" : "not-allowed",
            fontFamily: "'Georgia', serif", transition: "all 0.2s",
          }}>
          Submit Enrollment →
        </button>
        {!allUploaded && <p style={{ color: COLORS.gray, fontSize: 12, textAlign: "center", marginTop: 10 }}>All four tire photos are required to submit</p>}
      </div>
    </div>
  );
}

// ── Confirmation Page ─────────────────────────────────────────────────────────
function ConfirmationPage({ enrollment, contractNum, onDashboard }) {
  return (
    <div style={{ padding: "0 0 60px" }}>
      {/* Hero */}
      <div style={{ background: `linear-gradient(160deg, #0B3D1F, #0B1929)`, padding: "52px 28px 40px", textAlign: "center", borderBottom: `1px solid #1A7A4A44` }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>🛡️</div>
        <h1 style={{ color: COLORS.white, fontSize: 30, fontWeight: 700, marginBottom: 10, lineHeight: 1.3 }}>
          You're Protected!
        </h1>
        <p style={{ color: "#7ECFA0", fontSize: 16, lineHeight: 1.7, marginBottom: 4 }}>
          Enrollment complete. Drive with confidence.
        </p>
        <p style={{ color: COLORS.gray, fontSize: 14 }}>
          EnSure Tire has you covered from this moment forward.
        </p>
      </div>

      <div style={{ padding: "28px 24px" }}>
        {/* Contract number — featured */}
        <div style={{ background: `linear-gradient(135deg, ${COLORS.gold}22, ${COLORS.navyLight})`, border: `1px solid ${COLORS.gold}55`, borderRadius: 16, padding: 24, marginBottom: 24, textAlign: "center" }}>
          <div style={{ fontSize: 11, color: COLORS.gold, letterSpacing: 3, textTransform: "uppercase", fontWeight: 700, marginBottom: 10 }}>Your Contract Number</div>
          <div style={{ fontSize: 32, fontWeight: 700, color: COLORS.gold, letterSpacing: 3, fontFamily: "monospace", marginBottom: 6 }}>{contractNum}</div>
          <div style={{ fontSize: 12, color: COLORS.gray }}>Save this number — you'll need it for any claims</div>
        </div>

        {/* Summary */}
        <div style={{ background: COLORS.navyLight, borderRadius: 14, padding: 20, marginBottom: 20 }}>
          <div style={{ fontSize: 11, color: COLORS.gold, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, marginBottom: 14 }}>Enrollment Summary</div>
          {[
            ["Customer", `${enrollment.firstName || ""} ${enrollment.lastName || ""}`.trim() || "—"],
            ["Vehicle", [enrollment.year, enrollment.make, enrollment.model].filter(Boolean).join(" ") || "—"],
            ["Enrolled", new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })],
            ["Tires Documented", "4 of 4 ✓"],
            ["Email", enrollment.email || "—"],
          ].map(([label, value]) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid #2A4A6B`, gap: 12 }}>
              <span style={{ color: COLORS.gray, fontSize: 13, flexShrink: 0 }}>{label}</span>
              <span style={{ color: COLORS.white, fontSize: 13, fontWeight: 600, textAlign: "right" }}>{value}</span>
            </div>
          ))}
        </div>

        {/* Reminders */}
        <div style={{ background: COLORS.navyLight, borderRadius: 14, padding: 20, marginBottom: 28, borderLeft: `3px solid ${COLORS.gold}` }}>
          <div style={{ fontSize: 11, color: COLORS.gold, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, marginBottom: 12 }}>Stay Protected</div>
          {[
            "Keep your contract number for all future claims",
            "Always tell service advisors: do not remove tire weights",
            "Maintain your factory service schedule",
            "For claims: claims@ensuretire.com · 1-800-ENSURE-1",
          ].map((r, i) => (
            <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10 }}>
              <span style={{ color: COLORS.gold, flexShrink: 0, marginTop: 2 }}>•</span>
              <span style={{ color: COLORS.offWhite, fontSize: 13, lineHeight: 1.6 }}>{r}</span>
            </div>
          ))}
        </div>

        <button onClick={onDashboard}
          style={{ width: "100%", padding: "17px", borderRadius: 12, border: "none", background: COLORS.gold, color: COLORS.navy, fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "'Georgia', serif" }}>
          Go to My Profile →
        </button>
      </div>
    </div>
  );
}

// ── Dashboard / Member Home ───────────────────────────────────────────────────
function DashboardPage({ enrollment, tirePhotos, contractNum, enrollDate, onNav }) {
  const firstName = enrollment.firstName || "Member";
  const vehicle = [enrollment.year, enrollment.make, enrollment.model, enrollment.trim].filter(Boolean).join(" ") || "Your Vehicle";
  const tireKeys = ["lf", "rf", "lr", "rr"];
  const tireLabels = { lf: "Left Front", rf: "Right Front", lr: "Left Rear", rr: "Right Rear" };

  return (
    <div style={{ paddingBottom: 60 }}>
      {/* Welcome banner */}
      <div style={{ background: `linear-gradient(160deg, #0D2E48, #0B1929)`, padding: "32px 24px 28px", borderBottom: `1px solid ${COLORS.navyLight}` }}>
        <div style={{ fontSize: 12, color: COLORS.gold, letterSpacing: 3, textTransform: "uppercase", marginBottom: 6 }}>Welcome back</div>
        <h1 style={{ color: COLORS.white, fontSize: 26, fontWeight: 700, marginBottom: 4 }}>{firstName} 👋</h1>
        <div style={{ color: COLORS.gray, fontSize: 14 }}>Your EnSure Tire protection is active.</div>

        {/* Status pill */}
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#1A7A4A22", border: `1px solid #1A7A4A66`, borderRadius: 20, padding: "6px 14px", marginTop: 16 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#4ADE80", boxShadow: "0 0 6px #4ADE80" }} />
          <span style={{ color: "#7ECFA0", fontSize: 13, fontWeight: 600 }}>Coverage Active</span>
        </div>
      </div>

      <div style={{ padding: "24px 24px 0" }}>
        {/* Contract card */}
        <div style={{ background: `linear-gradient(135deg, ${COLORS.gold}18, ${COLORS.navyLight})`, border: `1px solid ${COLORS.gold}44`, borderRadius: 16, padding: "20px 22px", marginBottom: 20 }}>
          <div style={{ fontSize: 11, color: COLORS.gold, letterSpacing: 3, textTransform: "uppercase", fontWeight: 700, marginBottom: 10 }}>Contract Number</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: COLORS.gold, letterSpacing: 2, fontFamily: "monospace", marginBottom: 6 }}>{contractNum}</div>
          <div style={{ fontSize: 12, color: COLORS.gray }}>Enrolled {enrollDate}</div>
        </div>

        {/* Profile card */}
        <div style={{ background: COLORS.navyLight, borderRadius: 14, padding: 20, marginBottom: 20 }}>
          <div style={{ fontSize: 11, color: COLORS.gold, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, marginBottom: 14 }}>My Profile</div>
          {[
            ["Name", `${enrollment.firstName || ""} ${enrollment.lastName || ""}`.trim() || "—"],
            ["Phone", enrollment.phone || "—"],
            ["Email", enrollment.email || "—"],
            ["Address", [enrollment.address, enrollment.city, enrollment.state, enrollment.zip].filter(Boolean).join(", ") || "—"],
          ].map(([label, value]) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: `1px solid #2A4A6B`, gap: 12 }}>
              <span style={{ color: COLORS.gray, fontSize: 13, flexShrink: 0 }}>{label}</span>
              <span style={{ color: COLORS.white, fontSize: 13, textAlign: "right", wordBreak: "break-word", maxWidth: "60%" }}>{value}</span>
            </div>
          ))}
        </div>

        {/* Vehicle card */}
        <div style={{ background: COLORS.navyLight, borderRadius: 14, padding: 20, marginBottom: 20 }}>
          <div style={{ fontSize: 11, color: COLORS.gold, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, marginBottom: 14 }}>My Vehicle</div>
          <div style={{ color: COLORS.white, fontSize: 18, fontWeight: 700, marginBottom: 12 }}>🚗 {vehicle}</div>
          {[
            ["Color", enrollment.color || "—"],
            ["VIN", enrollment.vin || "—"],
            ["Mileage at Enrollment", enrollment.mileage ? `${Number(enrollment.mileage).toLocaleString()} mi` : "—"],
            ["Install Location", enrollment.dealer || "—"],
            ["Install Date", enrollment.installDate || "—"],
            ["Oil Change Interval", enrollment.oilChangeFrequency ? `Every ${Number(enrollment.oilChangeFrequency).toLocaleString()} miles` : "—"],
          ].filter(([, v]) => v && v !== "—").map(([label, value]) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: `1px solid #2A4A6B`, gap: 12 }}>
              <span style={{ color: COLORS.gray, fontSize: 13, flexShrink: 0 }}>{label}</span>
              <span style={{ color: COLORS.white, fontSize: 13, textAlign: "right", maxWidth: "55%", wordBreak: "break-all" }}>{value}</span>
            </div>
          ))}
        </div>

        {/* Tire photos */}
        {tireKeys.some(k => tirePhotos[k]) && (
          <div style={{ background: COLORS.navyLight, borderRadius: 14, padding: 20, marginBottom: 20 }}>
            <div style={{ fontSize: 11, color: COLORS.gold, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, marginBottom: 14 }}>Enrolled Tire Photos</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {tireKeys.map(key => (
                tirePhotos[key] ? (
                  <div key={key} style={{ borderRadius: 10, overflow: "hidden", position: "relative" }}>
                    <img src={tirePhotos[key]} alt={tireLabels[key]} style={{ width: "100%", height: 100, objectFit: "cover", display: "block" }} />
                    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "rgba(11,25,41,0.75)", padding: "5px 8px" }}>
                      <span style={{ color: COLORS.white, fontSize: 11, fontWeight: 600 }}>{tireLabels[key]}</span>
                    </div>
                  </div>
                ) : null
              ))}
            </div>
          </div>
        )}

        {/* Quick actions */}
        <div style={{ fontSize: 11, color: COLORS.gold, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700, marginBottom: 12 }}>Quick Actions</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 32 }}>
          <button onClick={() => onNav("claim")}
            style={{ background: COLORS.gold, border: "none", borderRadius: 12, padding: "16px 20px", cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ fontSize: 22 }}>📋</span>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.navy, fontFamily: "'Georgia', serif" }}>File a Claim</div>
              <div style={{ fontSize: 12, color: COLORS.navyMid, marginTop: 2 }}>Report a tire issue and start your claim</div>
            </div>
          </button>
          <button onClick={() => onNav("contact")}
            style={{ background: COLORS.navyLight, border: `1px solid #2A4A6B`, borderRadius: 12, padding: "16px 20px", cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ fontSize: 22 }}>✉️</span>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.white, fontFamily: "'Georgia', serif" }}>Contact Us</div>
              <div style={{ fontSize: 12, color: COLORS.gray, marginTop: 2 }}>Questions? We're here to help.</div>
            </div>
          </button>
          <button onClick={() => onNav("about")}
            style={{ background: COLORS.navyLight, border: `1px solid #2A4A6B`, borderRadius: 12, padding: "16px 20px", cursor: "pointer", textAlign: "left", display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ fontSize: 22 }}>ℹ️</span>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.white, fontFamily: "'Georgia', serif" }}>About EnSure Tire</div>
              <div style={{ fontSize: 12, color: COLORS.gray, marginTop: 2 }}>Learn about your protection plan</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Privacy & Terms Consent Screen ───────────────────────────────────────────
function PrivacyConsent({ onAccept }) {
  const [scrolled, setScrolled] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const scrollRef = useRef(null);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 20) setScrolled(true);
  };

  const sections = [
    {
      title: "1. Information We Collect",
      body: `When you enroll in the EnSure Tire Protection Program, we collect personal information you provide directly, including your name, address, phone number, email address, and vehicle information (year, make, model, VIN, mileage, and service history). We also collect photographs of your tires at the time of enrollment and any information you provide when submitting a claim.\n\nWe may automatically collect certain technical data when you use this application, including device type, operating system, and usage data, for the purpose of improving app performance and user experience.`
    },
    {
      title: "2. How We Use Your Information",
      body: `We use the information we collect to:\n\n• Enroll and administer your tire protection coverage\n• Process and manage claims you submit\n• Communicate with you about your coverage, claims, and program updates\n• Send you marketing communications, promotional offers, and product updates from EnSure Tire and our affiliated partners\n• Improve, personalize, and expand our products and services\n• Share relevant offers with trusted third-party service providers and automotive partners\n• Comply with legal obligations\n\nBy accepting these terms, you expressly consent to receiving marketing communications via email, SMS, and phone. You may opt out at any time by contacting us at privacy@ensuretire.com.`
    },
    {
      title: "3. Sharing of Your Information",
      body: `We may share your personal information with:\n\n• Authorized dealers and service facilities involved in administering your coverage\n• Third-party vendors and service providers who assist in operating our program\n• Marketing partners and automotive-industry affiliates for relevant product and service offers\n• Analytics providers who help us understand how our app is used\n• Law enforcement or government agencies when required by law\n\nWe do not sell your personal information to third parties for their independent marketing use without your explicit consent, except as described in this policy.`
    },
    {
      title: "4. Data Retention",
      body: `We retain your personal information for as long as your enrollment is active and for a reasonable period thereafter as necessary to comply with our legal obligations, resolve disputes, and enforce our agreements. Tire photographs taken at enrollment are retained for the duration of your coverage and may be used as evidence in claims proceedings.`
    },
    {
      title: "5. Your Rights",
      body: `Depending on your jurisdiction, you may have the right to access, correct, or delete personal information we hold about you. You may also have the right to object to or restrict certain processing of your data. To exercise any of these rights, please contact us at privacy@ensuretire.com. We will respond to your request within 30 days.`
    },
    {
      title: "6. Limitation of Liability / Hold Harmless",
      body: `TO THE FULLEST EXTENT PERMITTED BY APPLICABLE LAW, ENSURE TIRE, ITS PARENT COMPANIES, AFFILIATES, OFFICERS, EMPLOYEES, AGENTS, PARTNERS, AND LICENSORS SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING BUT NOT LIMITED TO LOSS OF PROFITS, DATA, OR GOODWILL, ARISING OUT OF OR IN CONNECTION WITH YOUR USE OF THIS APPLICATION OR THE ENSURE TIRE PROTECTION PROGRAM.\n\nYou agree to indemnify, defend, and hold harmless EnSure Tire and its affiliates, officers, agents, and employees from and against any claims, liabilities, damages, losses, and expenses arising out of or in any way connected with your access to or use of the application or your violation of these terms.\n\nOur total aggregate liability to you for any claim arising out of or relating to these terms or the program shall not exceed the total amount paid by you for the specific service giving rise to the claim in the twelve (12) months preceding the claim.`
    },
    {
      title: "7. Disclaimer of Warranties",
      body: `THIS APPLICATION AND THE ENSURE TIRE PROTECTION PROGRAM ARE PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT. ENSURE TIRE DOES NOT WARRANT THAT THE APPLICATION WILL BE UNINTERRUPTED, ERROR-FREE, OR FREE OF VIRUSES OR OTHER HARMFUL COMPONENTS.\n\nCoverage under the EnSure Tire Protection Program is subject to the specific terms, conditions, and exclusions set forth in your enrollment agreement. Enrollment through this application does not guarantee coverage for any specific claim.`
    },
    {
      title: "8. Arbitration & Dispute Resolution",
      body: `Any dispute, claim, or controversy arising out of or relating to these terms or the EnSure Tire Protection Program shall be resolved by binding arbitration administered in accordance with the rules of the American Arbitration Association. You agree to waive any right to a jury trial or to participate in a class action lawsuit. Arbitration shall take place in Harris County, Texas. Notwithstanding the foregoing, either party may seek injunctive or other equitable relief in any court of competent jurisdiction.`
    },
    {
      title: "9. Governing Law",
      body: `These terms shall be governed by and construed in accordance with the laws of the State of Texas, without regard to its conflict of law provisions. You consent to the exclusive jurisdiction of the state and federal courts located in Harris County, Texas for any disputes not subject to arbitration.`
    },
    {
      title: "10. Changes to This Policy",
      body: `We reserve the right to update these terms and privacy policy at any time. We will notify you of material changes by updating the effective date at the top of this document and, where appropriate, by sending a notification to the email address associated with your enrollment. Your continued use of the application after any changes constitutes acceptance of the updated terms.`
    },
    {
      title: "11. Contact Information",
      body: `EnSure Tire Protection Program\nclaims@ensuretire.com\nprivacy@ensuretire.com\n1-800-ENSURE-1\nMonday – Friday · 8am – 6pm CST\nCypress, TX`
    },
  ];

  return (
    <div style={{ position: "fixed", inset: 0, background: COLORS.navy, zIndex: 999, display: "flex", flexDirection: "column", maxWidth: 480, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ padding: "24px 24px 16px", borderBottom: `1px solid ${COLORS.navyLight}`, flexShrink: 0 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: COLORS.gold, marginBottom: 2 }}>EnSure Tire</div>
        <div style={{ fontSize: 11, color: COLORS.gray, letterSpacing: 3, textTransform: "uppercase" }}>Privacy Policy & Terms of Use</div>
        <div style={{ fontSize: 12, color: COLORS.gray, marginTop: 8 }}>Effective Date: January 1, 2026</div>
      </div>

      {/* Scroll prompt */}
      {!scrolled && (
        <div style={{ background: `${COLORS.gold}18`, borderBottom: `1px solid ${COLORS.gold}33`, padding: "10px 24px", flexShrink: 0, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 14 }}>👇</span>
          <span style={{ color: COLORS.gold, fontSize: 12, fontWeight: 600 }}>Please scroll to the bottom and read all terms before accepting</span>
        </div>
      )}

      {/* Scrollable content */}
      <div ref={scrollRef} onScroll={handleScroll}
        style={{ flex: 1, overflowY: "auto", padding: "20px 24px", WebkitOverflowScrolling: "touch" }}>
        <p style={{ color: COLORS.offWhite, fontSize: 14, lineHeight: 1.8, marginBottom: 24 }}>
          Welcome to the EnSure Tire Protection Program. Before you proceed, please read this Privacy Policy and Terms of Use carefully. By tapping "I Agree & Continue" below, you acknowledge that you have read, understood, and agree to be bound by all of the following terms and conditions.
        </p>

        {sections.map((s, i) => (
          <div key={i} style={{ marginBottom: 28 }}>
            <div style={{ color: COLORS.gold, fontSize: 13, fontWeight: 700, letterSpacing: 0.5, marginBottom: 10 }}>{s.title}</div>
            <div style={{ color: COLORS.offWhite, fontSize: 13, lineHeight: 1.85, whiteSpace: "pre-line" }}>{s.body}</div>
            {i < sections.length - 1 && <div style={{ borderBottom: `1px solid ${COLORS.navyLight}`, marginTop: 24 }} />}
          </div>
        ))}

        <div style={{ height: 20 }} />
      </div>

      {/* Footer: checkbox + button */}
      <div style={{ padding: "16px 24px 32px", borderTop: `1px solid ${COLORS.navyLight}`, background: COLORS.navy, flexShrink: 0 }}>
        {/* Checkbox */}
        <div onClick={() => scrolled && setAgreed(a => !a)}
          style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 16, cursor: scrolled ? "pointer" : "default", opacity: scrolled ? 1 : 0.4 }}>
          <div style={{
            width: 22, height: 22, borderRadius: 6, border: `2px solid ${agreed ? COLORS.gold : COLORS.gray}`,
            background: agreed ? COLORS.gold : "transparent", flexShrink: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.15s",
          }}>
            {agreed && <span style={{ color: COLORS.navy, fontSize: 13, fontWeight: 900 }}>✓</span>}
          </div>
          <span style={{ color: COLORS.offWhite, fontSize: 13, lineHeight: 1.6 }}>
            I have read and agree to the Privacy Policy, Terms of Use, marketing communications consent, hold harmless provisions, and arbitration agreement.
          </span>
        </div>

        <button
          onClick={() => { if (agreed) onAccept(); }}
          disabled={!agreed}
          style={{
            width: "100%", padding: "17px", borderRadius: 12, border: "none",
            background: agreed ? COLORS.gold : COLORS.navyLight,
            color: agreed ? COLORS.navy : COLORS.gray,
            fontSize: 16, fontWeight: 700,
            cursor: agreed ? "pointer" : "default",
            fontFamily: "'Georgia', serif",
            transition: "all 0.2s",
          }}>
          I Agree & Continue →
        </button>

        {!scrolled && (
          <p style={{ color: COLORS.gray, fontSize: 11, textAlign: "center", marginTop: 10 }}>
            You must scroll through and read all terms before accepting
          </p>
        )}
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [consented, setConsented] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [page, setPage] = useState("home");
  const [step, setStep] = useState(1);
  const [enrollment, setEnrollment] = useState({});
  const [disclosures, setDisclosures] = useState({});
  const [tirePhotos, setTirePhotos] = useState({});
  const [enrolled, setEnrolled] = useState(false);
  const [contractNum] = useState("ERT-" + Math.random().toString(36).substring(2, 8).toUpperCase());
  const [enrollDate] = useState(new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }));

  if (!consented) return <PrivacyConsent onAccept={() => setConsented(true)} />;

  const reset = () => {
    setStep(1);
    setEnrollment({});
    setDisclosures({});
    setTirePhotos({});
    setPage(enrolled ? "dashboard" : "home");
  };

  const completeEnrollment = () => {
    setEnrolled(true);
    setPage("dashboard");
  };

  const allData = { ...enrollment, ...disclosures, ...tirePhotos };

  return (
    <div style={styles.app}>
      {/* Header */}
      <div style={styles.header}>
        <div onClick={() => setPage(enrolled ? "dashboard" : "home")} style={{ cursor: "pointer" }}>
          <div style={styles.logo}>EnSure Tire</div>
          <div style={styles.logoSub}>Protection Program</div>
        </div>
        <button style={styles.menuBtn} onClick={() => setMenuOpen(true)}>
          <span style={{ fontSize: 16 }}>☰</span>
          <span>Menu</span>
        </button>
      </div>

      {/* Menu */}
      {menuOpen && <MenuOverlay onClose={() => setMenuOpen(false)} onNav={(id) => { setPage(id === "enroll" ? "enroll" : id); if (id === "enroll") setStep(1); setMenuOpen(false); }} />}

      {/* Pages */}
      {page === "home" && (
        <div style={{ padding: "40px 24px" }}>
          <div style={{ background: `linear-gradient(135deg, ${COLORS.navyLight}, ${COLORS.navy})`, borderRadius: 20, padding: 32, marginBottom: 32, border: `1px solid #2A4A6B`, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -20, right: -20, width: 120, height: 120, borderRadius: "50%", background: `${COLORS.gold}11`, border: `1px solid ${COLORS.gold}22` }} />
            <div style={{ fontSize: 44, marginBottom: 12 }}>🛞</div>
            <h1 style={{ color: COLORS.white, fontSize: 28, fontWeight: 700, marginBottom: 10, lineHeight: 1.3 }}>Protect Your Tires. Drive with Confidence.</h1>
            <p style={{ color: COLORS.gray, fontSize: 15, lineHeight: 1.7, marginBottom: 28 }}>Register your vehicle for EnSure Tire protection in under 5 minutes.</p>
            <button onClick={() => setPage("enroll")}
              style={{ background: COLORS.gold, border: "none", borderRadius: 12, padding: "16px 28px", color: COLORS.navy, fontSize: 16, fontWeight: 700, cursor: "pointer", fontFamily: "'Georgia', serif", width: "100%" }}>
              Start Enrollment →
            </button>
          </div>
          {[
            { icon: "📋", title: "3 Simple Steps", body: "Complete your profile, review disclosures, and document your tires." },
            { icon: "📷", title: "Photo Documentation", body: "We photograph each tire at enrollment to establish clear coverage baseline." },
            { icon: "🛡", title: "Coverage Active Immediately", body: "Your protection is active as soon as enrollment is submitted." },
          ].map(c => (
            <div key={c.title} style={{ display: "flex", gap: 16, padding: "18px 0", borderBottom: `1px solid ${COLORS.navyLight}` }}>
              <div style={{ fontSize: 28, flexShrink: 0 }}>{c.icon}</div>
              <div>
                <div style={{ color: COLORS.white, fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{c.title}</div>
                <div style={{ color: COLORS.gray, fontSize: 13, lineHeight: 1.6 }}>{c.body}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {page === "dashboard" && (
        <DashboardPage enrollment={enrollment} tirePhotos={tirePhotos} contractNum={contractNum} enrollDate={enrollDate} onNav={setPage} />
      )}

      {page === "enroll" && (
        <>
          <ProgressBar step={step} total={3} />
          {step === 1 && <EnrollmentPage data={enrollment} onChange={setEnrollment} onNext={() => setStep(2)} />}
          {step === 2 && <DisclosuresPage data={disclosures} onChange={setDisclosures} onNext={() => setStep(3)} onBack={() => setStep(1)} />}
          {step === 3 && (
            <TirePhotosPage data={tirePhotos} onChange={setTirePhotos} onBack={() => setStep(2)} onNext={() => setPage("confirm")} />
          )}
        </>
      )}

      {page === "confirm" && <ConfirmationPage enrollment={enrollment} contractNum={contractNum} onDashboard={completeEnrollment} />}
      {page === "claim" && <ClaimPage onBack={() => setPage(enrolled ? "dashboard" : "home")} enrollment={enrollment} />}
      {(page === "contact" || page === "about") && (
        <StaticPage page={page} onBack={() => setPage(enrolled ? "dashboard" : "home")} />
      )}
    </div>
  );
}
