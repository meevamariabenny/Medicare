// Clear safety notice reminding users that MediCare is a reminder tool only.
export default function SafetyNotice() {
  return (
    <aside className="safety-notice" role="note" aria-label="Healthcare safety notice">
      <strong>Important Notice:</strong> MediCare is a personal reminder and
      record-keeping tool only. It does not provide medical advice, diagnose
      conditions, or recommend medicines or doses. Always follow the
      instructions given by your qualified healthcare professional.
    </aside>
  );
}
