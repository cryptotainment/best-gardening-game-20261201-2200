// Sunny Patch — the garden itself: state, planting, watering, growth, days, seasons,
// weather, weeds, pests, shop, harvest and score. No drawing lives here.
import { CROPS, CROP_ORDER, DAYS_PER_SEASON, DAYS_PER_YEAR, SEASONS, WEATHERS, WIN_COINS, WIN_DAY } from './config.js';
import { chance, makeRng, pick } from './random.js';

export const STAGES = ['seed', 'sprout', 'growing', 'mature'];
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Ready!'];

export function seasonOf(day) {
  return SEASONS[Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

export function seasonIndexOf(day) {
  return Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function sellPrice(cropKey, day) {
  const crop = CROPS[cropKey];
  if (crop.bonusSeason && seasonOf(day).name === crop.bonusSeason) return crop.bonusSell;
  return crop.sell;
}

export function newWorld(seed = 1) {
  const rng = makeRng(seed);
  const plots = [];
  for (let i = 0; i < 12; i += 1) {
    plots.push({ crop: null, moisture: 0.45, weed: false, pest: false, pestDays: 0 });
  }
  return {
    seed,
    rng,
    day: 1,
    coins: 24,
    earned: 0,
    harvested: {},
    sold: 0,
    seeds: { radish: 3, lettuce: 2, carrot: 2, sunflower: 1, tomato: 1, pumpkin: 0 },
    plots,
    weather: 'sunny',
    log: ['Welcome to Sunny Patch! Plant seeds, water them, harvest at the right time.'],
    won: false,
    winShown: false,
    year: 1,
    daysPlayed: 0,
    muted: false,
  };
}

export function log(world, text) {
  world.log.unshift(text);
  if (world.log.length > 4) world.log.length = 4;
}

export function growthRate(world, plot) {
  const crop = CROPS[plot.crop.type];
  const season = seasonOf(world.day).name;
  let rate = 1 / crop.days;
  if (!crop.seasons.includes(season)) rate *= 0.5;
  if (season === 'Winter' && !crop.hardy) rate = 0;
  if (plot.weed) rate *= 0.5;
  if (plot.pest) rate *= 0.4;
  return rate;
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  const g = plot.crop.growth;
  if (g >= 1) return 3;
  if (g >= 0.66) return 2;
  if (g >= 0.33) return 1;
  return 0;
}

export function isMature(plot) {
  return plot.crop !== null && plot.crop.growth >= 1;
}

export function plantSeed(world, index, cropKey) {
  const plot = world.plots[index];
  if (!plot || plot.crop) return 'That bed is already planted.';
  if ((world.seeds[cropKey] ?? 0) <= 0) return `No ${CROPS[cropKey].name} seeds left — buy more in the shop.`;
  world.seeds[cropKey] -= 1;
  plot.crop = { type: cropKey, growth: 0 };
  plot.moisture = Math.max(plot.moisture, 0.35);
  log(world, `Planted ${CROPS[cropKey].name} in bed ${index + 1}.`);
  return null;
}

export function waterPlot(world, index) {
  const plot = world.plots[index];
  if (!plot) return 'No bed there.';
  plot.moisture = 1;
  if (plot.crop) log(world, `Watered the ${CROPS[plot.crop.type].name}.`);
  else log(world, `Watered bed ${index + 1} — nice damp soil.`);
  return null;
}

export function harvestPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.crop) return 'Nothing to harvest there.';
  if (!isMature(plot)) return `The ${CROPS[plot.crop.type].name} is not ripe yet (${STAGE_NAMES[stageOf(plot)]}).`;
  const price = sellPrice(plot.crop.type, world.day);
  world.coins += price;
  world.earned += price;
  world.sold += 1;
  world.harvested[plot.crop.type] = (world.harvested[plot.crop.type] ?? 0) + 1;
  log(world, `Harvested ${CROPS[plot.crop.type].name} for ${price} coins!`);
  plot.crop = null;
  plot.moisture = 0.4;
  return null;
}

export function clearPlot(world, index) {
  const plot = world.plots[index];
  if (!plot) return 'No bed there.';
  if (plot.weed) { plot.weed = false; log(world, `Pulled a weed from bed ${index + 1}.`); return null; }
  if (plot.pest) { plot.pest = false; plot.pestDays = 0; log(world, 'Squashed the aphids!'); return null; }
  if (plot.crop) { log(world, `Cleared the ${CROPS[plot.crop.type].name} from bed ${index + 1}.`); plot.crop = null; return null; }
  return 'That bed is already clear.';
}

export function squashPest(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.pest) return null;
  plot.pest = false;
  plot.pestDays = 0;
  log(world, 'Squashed the aphids!');
  return 'squashed';
}

export function pullWeed(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.weed) return null;
  plot.weed = false;
  log(world, `Pulled a weed from bed ${index + 1}.`);
  return 'pulled';
}

export function buySeed(world, cropKey) {
  const crop = CROPS[cropKey];
  if (world.coins < crop.cost) return `Not enough coins for ${crop.name} seeds (${crop.cost} coins).`;
  world.coins -= crop.cost;
  world.seeds[cropKey] = (world.seeds[cropKey] ?? 0) + 1;
  log(world, `Bought ${crop.name} seeds for ${crop.cost} coins.`);
  return null;
}

function rollWeather(world) {
  const season = seasonOf(world.day).name;
  const table = season === 'Winter'
    ? ['cloudy', 'cloudy', 'rainy', 'sunny']
    : season === 'Summer'
      ? ['sunny', 'sunny', 'sunny', 'cloudy', 'rainy']
      : ['sunny', 'sunny', 'cloudy', 'cloudy', 'rainy'];
  return pick(world.rng, table);
}

// One night passes: crops drink and grow, soil dries, weeds and pests may arrive.
export function endDay(world) {
  const season = seasonOf(world.day).name;
  for (const plot of world.plots) {
    if (plot.crop) {
      if (plot.moisture > 0.2) plot.crop.growth = Math.min(1, plot.crop.growth + growthRate(world, plot));
      if (plot.pest) {
        plot.pestDays += 1;
        if (plot.pestDays >= 2) {
          plot.crop.growth = Math.max(0, plot.crop.growth - 0.34);
          plot.pestDays = 0;
          log(world, `Aphids nibbled a ${CROPS[plot.crop.type].name} back a stage!`);
        }
      }
    }
    if (world.weather === 'rainy') plot.moisture = 1;
    else if (world.weather === 'sunny') plot.moisture = Math.max(0, plot.moisture - 0.35);
    else plot.moisture = Math.max(0, plot.moisture - 0.18);
    if (!plot.crop && chance(world.rng, 0.06)) plot.weed = true;
    if (plot.crop && !plot.pest && stageOf(plot) >= 1 && chance(world.rng, 0.09)) {
      plot.pest = true;
      plot.pestDays = 0;
      log(world, `Aphids appeared on a ${CROPS[plot.crop.type].name}! Click them to squash.`);
    }
  }
  world.day += 1;
  world.daysPlayed += 1;
  if (world.day > DAYS_PER_YEAR) {
    world.day = 1;
    world.year += 1;
    log(world, `Year ${world.year} begins — a fresh Spring!`);
  }
  const newSeason = seasonOf(world.day).name;
  if (newSeason !== season) log(world, `${newSeason} arrives — the garden changes with it.`);
  world.weather = rollWeather(world);
  if (world.weather === 'rainy') log(world, 'Rain overnight — every bed is soaked.');
  if (!world.won && world.day > WIN_DAY && world.earned >= WIN_COINS) {
    world.won = true;
  } else if (!world.won && world.day === WIN_DAY + 1 && world.earned < WIN_COINS) {
    log(world, `Autumn ends with ${world.earned} coins — the festival needed ${WIN_COINS}. Keep growing!`);
  }
  return world;
}

export function bestSeedToPlant(world) {
  // The autopilot's taste: the in-season crop with the best coins per day it can afford.
  const season = seasonOf(world.day).name;
  let best = null;
  let bestValue = -1;
  for (const key of CROP_ORDER) {
    const crop = CROPS[key];
    if ((world.seeds[key] ?? 0) <= 0) continue;
    const inSeason = crop.seasons.includes(season) ? 1 : 0.4;
    const value = (sellPrice(key, world.day) / crop.days) * inSeason;
    if (value > bestValue) { bestValue = value; best = key; }
  }
  return best;
}

export function ensureSeeds(world) {
  // The autopilot shops before it plants: keep at least 2 of each cheap seed.
  for (const key of ['radish', 'lettuce', 'carrot']) {
    while ((world.seeds[key] ?? 0) < 2 && world.coins >= CROPS[key].cost) buySeed(world, key);
  }
  if ((world.seeds.pumpkin ?? 0) < 1 && seasonOf(world.day).name === 'Autumn' && world.coins >= CROPS.pumpkin.cost) {
    buySeed(world, 'pumpkin');
  }
}
