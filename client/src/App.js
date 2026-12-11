import './App.css';
import { useEffect, useRef, useState } from 'react';

import ParkZoneGrid from './ParkZoneGrid';
import UnprocessedEventsCard from './UnprocessedEventsCard';
import ZoneDetailsCard from './ZoneDetailsCard';

function App() {
  const [data, setData] = useState({});
  const [zoneId, setZoneId] = useState();
  const [showZoneDetails, setShowZoneDetails] = useState(false);
  const [dataIsLoaded, setDataIsLoaded] = useState(false);
  const [error, setError] = useState(null);

  const date = new Date().toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const zoneDetailsRef = useRef(null);

  useEffect(() => {
    const loadParkData = async () => {
      try {
        const response = await fetch('/parkzones');

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const json = await response.json();
        setData(json);
      } catch (error) {
        setError(error.message);
      } finally {
        setDataIsLoaded(true);
      }
    };

    loadParkData();
  }, []);

  useEffect(() => {
    if (showZoneDetails) {
      zoneDetailsRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }, [showZoneDetails, zoneId]);

  return (
    <div className="App">
      <img
        className="logo"
        src={
          'https://storage.googleapis.com/root-bank/dinoparks/dinoparks-logo.png'
        }
        alt="Dinopark logo"
      />
      <div className="card">
        <div className="card-header">
          <h1>Park Zones</h1>
          <h2 className="secondary">{date}</h2>
        </div>
        {!dataIsLoaded && <p>Loading...</p>}
        {error && <p>Unable to load park data. Please try again.</p>}
        {data?.unprocessedEvents?.length > 0 && (
          <p className="data-warning">
            Warning: Some park logs could not be processed. The grid may not
            accurately reflect park conditions.
          </p>
        )}
        {dataIsLoaded && !error && (
          <ParkZoneGrid
            zones={data?.zones}
            setZoneId={setZoneId}
            setShowZoneDetails={setShowZoneDetails}
          />
        )}
      </div>
      {data?.unprocessedEvents?.length > 0 && (
        <UnprocessedEventsCard unprocessedEvents={data.unprocessedEvents} />
      )}
      {showZoneDetails && (
        <div ref={zoneDetailsRef} className="zone-details-scroll-target">
          <ZoneDetailsCard
            zoneId={zoneId}
            data={data}
            setShowZoneDetails={setShowZoneDetails}
          />
        </div>
      )}
    </div>
  );
}

export default App;
