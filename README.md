# Dinopark

Dinopark covers an expansive area. As such maintenance of facilities and security features (fences,
cameras, etc.) are a constant effort. Here at park maintenance, we take our jobs very seriously. If we didn’t,
someone would get hurt! We need you to create a tool to help make our jobs safer and more efficient. Last
year we lost eight workers. We really want to get that number down.

## Operation Rules

- The park is divided into a 16 x 26 grid where zones are labelled A0 - Z16. The letters A-Z represent the columns and the numbers 1-16 represent the rows.
- Each zone in the grid needs maintenance every 30 days if there has been activity in that zone.
- Activity in a zone is defined as a dinosaur being present in or moving through the zone.
- A zone if safe to enter if there are no carnivorous dinosaurs in the zone or if all of the carnivorous dinosaurs in the zone have been fed and are currently digesting their food.
- A zone is dangerous if there are carnivorous dinosaurs in the zone which are not currently digesting their food.

## Using the application

- The UI displays a 16x26 grid representing each zone. A zone is coloured according to it's safety level.
- A zone is green if it is known that there are no carnivores in the area or all carnivores in the area have been fed / are currently digesting their food.
- A zone is red if there are carnivores in the zone that have not been fed within their digestion time.
- A zone is left white if there have not been any significant logs provided for the zone, thus we are unable to tell with confidence if the zone is safe or not.
- A wrench icon is present in a zone's corresponding grid if maintenance is required on that zone.
- To see a breakdown of the reasoning behind the zone status, click on the corresponding cell in the grid.
- The zone details card includes when the last maintenance was performed, a list of dinosaurs currently in the zone, as well as an activities log of events that have happened in the selected zone.
- Any events that could not be processed, whether due to and unknown type or malformed log, is surfaced in the "Unprocessed Events" card shown under the grid.

## Assumptions

- Spec lists grid rows from 0 - 15 but the NULPS and mock design have rows as 1 - 16, therefore 1 - 16 was used in this implementation
- Zones are left white if there has not been any logs linked to that zone.
- A dinosaur will only be added once. If a dinosaur is added back, it is treated the same as a new dinosaur where location and last fed is assumed to not be set.
- The NULS documentation for the "fed_dinosaur" and "dino_removed" events shows that the logs should include `id`, but the actual returned logs contain `dinosaur_id`. The documentation has been chosen as the expected valid formate for these events. The events coming from the logs are currently being shown as unprocessed and won’t update the dinosaur state because of this.

## Future Improvements

- Make grid keyboard accessible and improve generally accessibility of the application
- Split unprocessed events from the log into categories such as "Unknown Type", "Missing field", etc
- Improve responsiveness of page

## Running the application

- run `npm run start` in the root folder. This will install dependencies and concurrently start up the server and client.
