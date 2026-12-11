export default function UnprocessedEventsCard({ unprocessedEvents }) {
  return (
    <div className="card">
      <div className="card-header">
        <h1>Unprocessed Events</h1>
      </div>

      <p>The following logs were not processed: </p>
      {unprocessedEvents.map((event, index) => (
        <pre key={index}>
          <code>{JSON.stringify(event, null, 2)}</code>
        </pre>
      ))}
    </div>
  );
}
