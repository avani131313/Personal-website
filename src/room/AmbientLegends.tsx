export default function AmbientLegends({ hidden }: { hidden: boolean }) {
  return <div className="ambient-legends" hidden={hidden} aria-hidden="true">
    <div id="ambient-RateRace" className="ambient-legend" style={{visibility:'hidden'}}><span>RateRace · 1st place</span><strong>$5,000 ↗</strong></div>
    <div id="ambient-ClinicQuick" className="ambient-legend" style={{visibility:'hidden'}}><span>ClinicQuick · PointClickCare</span><strong>Runner-up ↗</strong></div>
  </div>;
}
