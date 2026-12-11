const formatDate = (isoString) => {
  if (!isoString) return null;

  const date = new Date(isoString);

  return new Intl.DateTimeFormat('en-GB', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export default function ZoneDetailsCard({
  zoneId,
  setShowZoneDetails,
  data = {},
}) {
  const zone = data?.zones?.[zoneId];
  const dinosaursInZone = (data?.dinos ?? []).filter(
    (dinoData) => dinoData.last_location === zoneId && !dinoData.removed_at
  );
  const activities = (data?.processedLogs ?? []).filter(({ zones }) =>
    (zones ?? []).includes(zoneId)
  );
  const statusText =
    {
      safe: 'Safe to enter',
      danger: 'Not safe to enter',
    }[zone?.status] ?? 'Unable to determine safety level';

  const statusClass =
    zone?.status === 'safe' || zone?.status === 'danger'
      ? zone.status
      : 'unknown';

  return (
    <section className="card">
      <div className="card-header">
        <h2 id="zone-heading">Zone {zoneId}</h2>
        <button
          type="button"
          onClick={() => setShowZoneDetails(false)}
          className="closeButton"
        >
          &times;
        </button>
      </div>

      <p className={`zone-status zone-status--${statusClass}`}>{statusText}</p>

      <section className="zone-section">
        <h3>Maintenance</h3>
        <dl className="zone-meta">
          <div>
            <dt>Last performed</dt>
            <dd>
              {zone?.last_maintenance
                ? formatDate(zone.last_maintenance)
                : 'No maintenance logged'}
            </dd>
          </div>
          <div>
            <dt>Maintenance needed</dt>
            <dd>
              {typeof zone?.needs_maintenance === 'boolean'
                ? zone.needs_maintenance
                  ? 'Yes'
                  : 'No'
                : 'Unable to determine'}
            </dd>
          </div>
        </dl>
      </section>

      <section className="zone-section">
        <h3>Dinosaurs</h3>
        {dinosaursInZone.length > 0 ? (
          <ul className="dino-list">
            {dinosaursInZone.map((dino) => (
              <li className="dino-item" key={dino.id}>
                <h4>{dino.name}</h4>
                <dl className="dino-facts">
                  <div>
                    <dt>Species</dt>
                    <dd>{dino.species}</dd>
                  </div>
                  <div>
                    <dt>Gender</dt>
                    <dd style={{ textTransform: 'capitalize' }}>
                      {dino.gender}
                    </dd>
                  </div>
                  <div>
                    <dt>Diet</dt>
                    <dd>{dino.herbivore ? 'Herbivore' : 'Carnivore'}</dd>
                  </div>
                  <div>
                    <dt>Hungry</dt>
                    <dd>{dino.hungry ? 'Yes' : 'No'}</dd>
                  </div>
                  <div>
                    <dt>Last fed</dt>
                    <dd>
                      {dino.last_fed ? formatDate(dino.last_fed) : 'Not logged'}
                    </dd>
                  </div>
                  <div>
                    <dt>Digestion period</dt>
                    <dd>{dino.digestion_period_in_hours} hours</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        ) : (
          <p>None in this zone</p>
        )}
      </section>

      <section className="zone-section">
        <h3>Recent activity</h3>
        {activities.length > 0 ? (
          <ol className="activity-list">
            {activities.map((activity, index) => (
              <li key={index}>
                <time dateTime={activity.time}>
                  {formatDate(activity.time)}
                </time>
                <p>{activity.message}</p>
              </li>
            ))}
          </ol>
        ) : (
          <p>No activity logged</p>
        )}
      </section>
    </section>
  );
}
