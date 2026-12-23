import { PRIVACY_POLICY, REFUND_POLICY, TERMS_OF_SERVICE } from "../content/about";
import { PageHead } from "./page-head";

interface LegalViewProps {
  mode: "privacy" | "terms" | "refunds";
  onBackHome: () => void;
  onOpenContact: () => void;
}

export function LegalView({ mode, onBackHome, onOpenContact }: LegalViewProps) {
  const doc =
    mode === "privacy"
      ? PRIVACY_POLICY
      : mode === "terms"
        ? TERMS_OF_SERVICE
        : REFUND_POLICY;
  const title =
    mode === "privacy"
      ? "Privacy Policy"
      : mode === "terms"
        ? "Terms of Service"
        : "Refund & Cancellation";

  return (
    <div className="about-shell page-shell">
      <PageHead
        eyebrow={`Legal · ${doc.updated}`}
        title={title}
        lede={doc.lede}
      />

      <div className="page-body">
        <div className="legal-list">
          {doc.sections.map((section) => (
            <section key={section.num} className="legal-row">
              <div className="legal-row-meta">
                <span className="studio-step-pill">{section.num}</span>
                <h2 className="legal-row-title">{section.heading}</h2>
              </div>
              <div className="legal-row-body">
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="legal-actions">
          <button type="button" className="contact-copy" onClick={onOpenContact}>
            Questions? Contact studio
          </button>
          <button type="button" className="studio-inline-action" onClick={onBackHome}>
            ← Back to wegrewup
          </button>
        </div>
      </div>
    </div>
  );
}
