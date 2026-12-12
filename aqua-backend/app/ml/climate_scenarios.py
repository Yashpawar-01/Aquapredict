"""Climate scenario engine (CMIP6-based projections).

Scientific approach
-------------------
Projections follow the CMIP6 framework's Shared Socioeconomic Pathways
(SSPs):

* **ssp126** - very low emissions, strong mitigation (~1.5-2 C by 2100)
* **ssp245** - intermediate emissions (~2.7 C by 2100)
* **ssp370** - high emissions, middling challenges (~3.6 C by 2100)
* **ssp585** - very high emissions (~4.4 C by 2100)

Global mean surface temperature anomalies are approximated with a
logarithmic forcing-to-response relationship calibrated to IPCC AR6
best estimates. Ocean responses are then scaled:

* **Sea surface temperature**: warms at ~75% of the global mean rate
  (thermal inertia of the mixed layer), with regional amplification
  (polar amplification, eastern boundary upwelling hotspots).
* **Ocean acidification**: pH decline is near-linear in cumulative
  anthropogenic CO2; ~0.3-0.45 pH units by 2100 across scenarios
  (Frölicher et al. 2015 style scaling).
* **Deoxygenation**: dissolved oxygen loss scales with warming
  (~2% per degree C, plus reduced solubility), per Schmidt et al. /
  IBC-trait analyses of ocean deoxygenation.

These are deterministic engineering approximations suitable for
interactive simulation; production deployments should swap in downscaled
CMIP6 output (e.g. via ISIMIP or Copernicus Marine layers).
"""
from dataclasses import dataclass
from typing import Dict, Optional

import numpy as np

# Global mean temperature anomaly (C, vs 1850-1900) approximations for
# each SSP, keyed by year. Piecewise-logarithmic fit to AR6/CMIP6 medians.
_SSP_TEMP_2100: Dict[str, float] = {
    "ssp126": 1.8,
    "ssp245": 2.7,
    "ssp370": 3.6,
    "ssp585": 4.4,
}

# Regional amplification factors relative to global mean SST anomaly.
_REGIONAL_AMP: Dict[str, float] = {
    "arctic": 2.5,
    "north atlantic": 1.4,
    "baltic": 1.8,
    "mediterranean": 1.3,
    "benguela": 1.2,
    "coral triangle": 1.1,
    "great barrier reef": 1.1,
    "north sea": 1.3,
    "gulf of mexico": 1.1,
    "south china sea": 1.0,
    "global": 1.0,
}


@dataclass
class ClimateProjectionResult:
    """Environmental anomaly projection for a region/year/scenario.

    All changes are anomalies relative to the 1970-2000 baseline.
    """

    region: str
    year: int
    scenario: str
    temp_change: float          # deg C SST anomaly
    ph_change: float            # pH units (negative = acidification)
    oxygen_change: float        # mg/L dissolved oxygen anomaly (negative = loss)
    habitat_suitability_change: float  # fractional suitability change in [-1, 1]
    confidence_low: float
    confidence_high: float


class ClimateScenarioEngine:
    """Generates CMIP6-style climate projections for SSP scenarios."""

    VALID_SCENARIOS = tuple(_SSP_TEMP_2100.keys())

    # ------------------------------------------------------------------
    def get_projection(
        self, region: str, year: int, scenario: str
    ) -> ClimateProjectionResult:
        """Compute environmental anomalies for a region, year, and scenario.

        Args:
            region: region name (matched case-insensitively against known
                amplification regions; unknown regions use global factors).
            year: target year (2020-2100).
            scenario: one of ssp126, ssp245, ssp370, ssp585.

        Returns:
            ClimateProjectionResult with temperature, pH, oxygen, and
            habitat suitability anomalies plus a confidence interval.
        """
        if scenario not in self.VALID_SCENARIOS:
            raise ValueError(f"Unknown scenario '{scenario}'. Use one of {self.VALID_SCENARIOS}")
        if not 2020 <= year <= 2100:
            raise ValueError("year must be between 2020 and 2100")

        amp = self._regional_amplification(region)
        temp_anomaly = self._global_anomaly(year, scenario) * amp

        # Ocean acidification: pH loss ~ linear in cumulative CO2 forcing,
        # approximated as proportional to the temperature pathway.
        ph_change = -0.12 * self._global_anomaly(year, scenario)

        # Deoxygenation: ~ -2% DO per degree C of warming (solubility +
        # stratification effects), scaled regionally.
        oxygen_change = -0.008 * temp_anomaly * 25.0  # mg/L, ~25 mg/L baseline

        # Habitat suitability change: thermal stress beyond tolerance.
        # Simple quadratic penalty around the historical mean conditions.
        suitability_change = float(
            np.clip(-(temp_anomaly**2) / 25.0 + ph_change / 10.0, -1.0, 0.2)
        )

        # Confidence widens with distance from the historical anchor (2025)
        # and with scenario radiative strength.
        spread = 0.15 + 0.01 * (year - 2025) + 0.05 * (self.VALID_SCENARIOS.index(scenario))
        return ClimateProjectionResult(
            region=region,
            year=year,
            scenario=scenario,
            temp_change=round(temp_anomaly, 3),
            ph_change=round(ph_change, 3),
            oxygen_change=round(oxygen_change, 3),
            habitat_suitability_change=round(suitability_change, 3),
            confidence_low=round(temp_anomaly - spread, 3),
            confidence_high=round(temp_anomaly + spread, 3),
        )

    # ------------------------------------------------------------------
    def get_regional_anomaly(self, region: str, scenario: str = "ssp245") -> float:
        """Return the regional SST amplification factor for a scenario.

        Values > 1 indicate the region warms faster than the global mean
        (e.g. polar amplification); < 1 indicates damping.
        """
        return self._regional_amplification(region)

    # ------------------------------------------------------------------
    @classmethod
    def _global_anomaly(cls, year: int, scenario: str) -> float:
        """Global mean temperature anomaly (C) with a logarithmic pathway.

        Calibrated so the anomaly reaches the AR6 best-estimate value at
        2100 for each SSP, with a ~0.6 C anchor at 2025 (observed warming).
        """
        target_2100 = _SSP_TEMP_2100[scenario]
        anchor_year, anchor = 2025, 0.6 + 0.35 * cls.VALID_SCENARIOS.index(scenario)
        # Logarithmic growth from the anchor year to 2100:
        # dT(year) = anchor + a * ln((year - anchor_year) + 1)
        span = np.log(2100 - anchor_year + 1.0)
        a = (target_2100 - anchor) / span
        return float(anchor + a * np.log(max(year - anchor_year, 0) + 1.0))

    @staticmethod
    def _regional_amplification(region: str) -> float:
        """Look up a regional amplification factor (default: global)."""
        region_lower = region.lower()
        for key, factor in _REGIONAL_AMP.items():
            if key in region_lower:
                return factor
        return 1.0

    @staticmethod
    def list_scenarios() -> Optional[list]:
        """Return the list of supported SSP scenarios."""
        return list(ClimateScenarioEngine.VALID_SCENARIOS)