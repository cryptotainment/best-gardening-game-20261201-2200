// The screenshot scenes behind ?shot=start|play|harvest|festival. Each one plays the
// real rules forward from a fresh world for a fixed number of days, steered by a simple
// autopilot (harvest what is ripe, water every bed, plant the best in-season seed it
// can afford), so the frame is what a real game looks like and the same seed always
// gives the same frame.
import { bestSeedToPlant, endDay, ensureSeeds, harvestPlot, isMature, newWorld, plantSeed, waterPlot } from './world.js';

function autoDay(world) {
  ensureSeeds(world);
  for (let i = 0; i < 12; i += 1) {
    const plot = world.plots[i];
    if (plot.pest) { plot.pest = false; plot.pestDays = 0; }
    if (plot.weed) plot.weed = false;
    if (isMature(plot)) harvestPlot(world, i);
  }
  for (let i = 0; i < 12; i += 1) {
    const plot = world.plots[i];
    if (!plot.crop) {
      const key = bestSeedToPlant(world);
      if (key) plantSeed(world, i, key);
    }
    waterPlot(world, i);
  }
  endDay(world);
}

/**
 * Set `world` to the named scene and return the overlay to draw over it:
 * 'title' for the start screen, 'win' for the festival, null for plain play.
 */
export function stageShot(name, seed, world) {
  if (name === 'start') {
    // A fresh Spring morning: three beds planted, the can in hand.
    plantSeed(world, 0, 'radish');
    plantSeed(world, 1, 'lettuce');
    plantSeed(world, 5, 'carrot');
    waterPlot(world, 0);
    waterPlot(world, 1);
    waterPlot(world, 5);
    return 'title';
  }
  if (name === 'harvest') {
    // Late Autumn, beds full of ripe pumpkins and tomatoes, shelves stocked.
    while (world.day < 19) autoDay(world);
    return null;
  }
  if (name === 'festival') {
    // Play until the Harvest Festival is won, then show the win screen.
    let guard = 0;
    while (!world.won && guard < 40) { autoDay(world); guard += 1; }
    return world.won ? 'win' : null;
  }
  // Default: a busy Summer day with crops at every stage of growth.
  while (world.day < 10) autoDay(world);
  return null;
}

export function freshWorldForShot(name, seed) {
  const world = newWorld(seed);
  const overlay = stageShot(name, seed, world);
  return { world, overlay };
}
