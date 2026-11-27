import { createScenarioSnapshot } from '../data/mockPsiScenarios';
import { HazeScenarioId, PsiSnapshot } from '../types/psi';

/**
 * Frontend PSI Data Adapter
 *
 * Currently serves realistic local Singapore regional telemetry so the UI can be
 * tested across all 5 NEA PSI bands before connecting a live backend or data.gov.sg.
 *
 * When ready to connect the live Singapore NEA API:
 *   GET https://api.data.gov.sg/v1/environment/psi
 *   GET https://api.data.gov.sg/v1/environment/pm25
 * Map `items[0].readings.psi_twenty_four_hourly`, `pm25_twenty_four_hourly`,
 * `pm10_twenty_four_hourly`, `so2_twenty_four_hourly`, `co_eight_hour_max`,
 * and `o3_eight_hour_max` into the `PsiSnapshot` shape below.
 */
export async function fetchPsiSnapshot(
  scenarioId: HazeScenarioId,
  refreshCount = 0
): Promise<PsiSnapshot> {
  await new Promise((resolve) => setTimeout(resolve, 360));
  return createScenarioSnapshot(scenarioId, refreshCount);
}
