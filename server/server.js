const express = require('express');
const app = express();

const processLogs = async () => {
  const url = 'https://dinoparks.herokuapp.com/nudls/feed';

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  const parkLog = await response.json();

  // Logs are processed oldest first
  parkLog.sort((a, b) => Date.parse(a.time) - Date.parse(b.time));

  const processedLogs = [];
  const unprocessedEvents = [];
  const dinos = new Map();
  const zones = new Map();

  parkLog.forEach((logData) => {
    const {
      id,
      kind,
      name,
      species,
      gender,
      herbivore,
      digestion_period_in_hours,
      time,
      location,
      dinosaur_id,
    } = logData;

    if (!time) {
      unprocessedEvents.push(logData);
      return;
    }

    switch (kind) {
      case 'maintenance_performed':
        if (!location) {
          unprocessedEvents.push(logData);
          break;
        }
        zones.set(location, {
          ...(zones.get(location) ?? {}),
          last_maintenance: time,
        });
        processedLogs.push({
          message: `Maintenance was performed on zone ${location}`,
          zones: [location],
          time,
        });
        break;

      case 'dino_added':
        if (
          !id ||
          typeof digestion_period_in_hours !== 'number' ||
          !Number.isFinite(digestion_period_in_hours) ||
          digestion_period_in_hours <= 0 ||
          typeof herbivore !== 'boolean'
        ) {
          unprocessedEvents.push(logData);
          break;
        }
        dinos.set(id, {
          name,
          species,
          gender,
          herbivore,
          digestion_period_in_hours,
          last_fed: null,
          added_at: time,
        });
        processedLogs.push({
          message: `Dinosaur ${name ?? id} was added to the park`,
          dino: id,
          time,
        });
        break;

      case 'dino_removed':
        if (!id) {
          unprocessedEvents.push(logData);
          break;
        }
        if (dinos.has(id)) {
          const dinoData = dinos.get(id);
          dinos.set(id, { ...dinoData, removed_at: time });
          processedLogs.push({
            message: `Dinosaur ${dinoData.name ?? id} was removed from the park`,
            dino: id,
            zones: [dinoData.last_location],
            time,
          });
        } else {
          unprocessedEvents.push(logData);
          break;
        }
        break;

      case 'dino_location_updated':
        if (!(dinosaur_id && location)) {
          unprocessedEvents.push(logData);
          break;
        }
        if (dinos.has(dinosaur_id)) {
          const dinoData = dinos.get(dinosaur_id);
          dinos.set(dinosaur_id, {
            ...dinoData,
            last_location: location,
            moved_at: time,
          });
          processedLogs.push({
            message: `Dinosaur ${dinoData.name ?? dinosaur_id} moved ${dinoData.last_location ? 'from zone ' + dinoData.last_location : ''} to zone ${location}`,
            dino: dinosaur_id,
            zones: [dinoData.last_location, location],
            time,
          });
          zones.set(location, {
            ...(zones.get(location) ?? {}),
            last_activity: time,
          });
          if (dinoData.last_location) {
            zones.set(dinoData.last_location, {
              ...(zones.get(dinoData.last_location) ?? {}),
              last_activity: time,
            });
          }
        } else {
          unprocessedEvents.push(logData);
          break;
        }
        break;

      case 'dino_fed':
        if (!id) {
          unprocessedEvents.push(logData);
          break;
        }
        if (dinos.has(id)) {
          const dinoData = dinos.get(id);
          dinos.set(id, { ...dinoData, last_fed: time });
          processedLogs.push({
            message: `Dinosaur ${dinoData.name ?? id} was fed`,
            dino: id,
            zones: [dinoData.last_location],
            time,
          });
        } else {
          unprocessedEvents.push(logData);
          break;
        }
        break;

      default:
        unprocessedEvents.push(logData);
    }
  });

  dinos.forEach((dinoData, id) => {
    const lastFed = dinoData.last_fed;
    const digestionPeriod = dinoData.digestion_period_in_hours;

    const hungry =
      !lastFed ||
      new Date(lastFed) <
        new Date(Date.now() - digestionPeriod * 60 * 60 * 1000);

    dinos.set(id, { ...dinoData, hungry });
  });

  zones.forEach((zoneData, id) => {
    const lastMaintenance = zoneData.last_maintenance;
    const lastActivity = zoneData.last_activity;

    const hasDinosaursInZone = Array.from(dinos.values()).some(
      (dinoData) => dinoData.last_location === id && !dinoData.removed_at
    );

    const hasHungryCarnivore = Array.from(dinos.values()).some(
      (dinoData) =>
        dinoData.last_location === id &&
        !dinoData.herbivore &&
        !dinoData.removed_at &&
        dinoData.hungry
    );

    const status = hasHungryCarnivore ? 'danger' : 'safe';

    if (!lastMaintenance && lastActivity) {
      zones.set(id, { ...zoneData, needs_maintenance: true, status });
    } else if (
      ((lastActivity && new Date(lastActivity) > new Date(lastMaintenance)) ||
        hasDinosaursInZone) &&
      new Date() - new Date(lastMaintenance) > 30 * 24 * 60 * 60 * 1000
    ) {
      zones.set(id, { ...zoneData, needs_maintenance: true, status });
    } else {
      zones.set(id, { ...zoneData, needs_maintenance: false, status });
    }
  });

  processedLogs.sort((a, b) => Date.parse(b.time) - Date.parse(a.time));

  return {
    zones: Object.fromEntries(zones),
    unprocessedEvents,
    dinos: Array.from(dinos, ([id, data]) => ({ id, ...data })),
    processedLogs,
  };
};

app.get('/parkzones', async (req, res) => {
  try {
    const result = await processLogs();
    return res.json(result);
  } catch (error) {
    console.error('Failed to process API data:', error);
    return res.status(502).json({
      error: 'Failed to fetch park logs',
    });
  }
});

app.listen(3001, () => {
  console.log('Server is running on port 3001');
});
