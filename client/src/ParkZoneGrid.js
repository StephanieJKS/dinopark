export default function ParkZoneGrid({ zones, setZoneId, setShowZoneDetails }) {
  const colLabels = Array(26)
    .fill()
    .map((_, i) => `${String.fromCharCode(65 + i)}`);
  const rowLabels = Array(16)
    .fill()
    .map((_, i) => `${i + 1}`);

  return (
    <table>
      <tbody>
        {rowLabels.map((rowLabel, rowIndex) => (
          <tr key={rowIndex}>
            <th scope="row">{rowLabel}</th>

            {colLabels.map((colLabel, colIndex) => {
              const key = `${colLabel}${rowLabel}`;
              const zoneData = (zones ?? {})[key];
              return (
                <td
                  key={colIndex}
                  data-status={zoneData?.status}
                  onClick={() => {
                    setZoneId(key);
                    setShowZoneDetails(true);
                  }}
                >
                  {zoneData?.needs_maintenance && (
                    <img
                      className="maintenance"
                      src={
                        'https://storage.googleapis.com/root-bank/dinoparks/dino-parks-wrench.png'
                      }
                      alt="Maintenance"
                    />
                  )}
                </td>
              );
            })}
          </tr>
        ))}
        <tr>
          <th></th>
          {colLabels.map((label, colIndex) => (
            <th key={colIndex} scope="col">
              {label}
            </th>
          ))}
        </tr>
      </tbody>
    </table>
  );
}
