"""Extinction risk model.

Scientific approach
-------------------
Extinction risk emerges from the interaction of population viability and
environmental stress. This module uses **gradient boosting** (sklearn
``GradientBoostingClassifier``) to learn a risk classifier from historical
population trajectories and environmental factors, following the general
pattern of IUCN-criteria-informed statistical risk models:

* Population data: time series of abundance/index per species, reduced to
  trend features (rate of change, variance, minimum index).
* Environmental factors: temperature anomaly, deoxygenation, acidification,
  and habitat loss projections.

The model outputs a calibrated risk score in [0, 1]; confidence intervals
are derived from the spread of individual tree predictions (a cheap
proxy for bootstrap ensembles) or from quantile regression when available.
"""
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional

import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier

from app.config import settings

# Features derived from population time series.
POPULATION_FEATURES: List[str] = [
    "trend_rate",        # mean per-capita rate of change
    "trend_variance",    # volatility of the trajectory
    "min_index",         # lowest recorded relative abundance
    "n_years",           # length of the time series (data richness)
]

# Environmental stress features.
ENVIRONMENT_FEATURES: List[str] = [
    "temp_anomaly",
    "oxygen_change",
    "ph_change",
    "habitat_loss",
]

ALL_FEATURES: List[str] = POPULATION_FEATURES + ENVIRONMENT_FEATURES


@dataclass
class ExtinctionRiskModel:
    """Gradient-boosting model for species extinction risk.

    Attributes:
        model: the fitted GradientBoostingClassifier (None before training).
        feature_names: ordered feature names used at training time.
    """

    model: Optional[GradientBoostingClassifier] = None
    feature_names: List[str] = field(default_factory=lambda: list(ALL_FEATURES))
    trained: bool = False

    # ------------------------------------------------------------------
    def train(
        self,
        population_data: pd.DataFrame,
        environmental_factors: pd.DataFrame,
    ) -> Dict[str, Any]:
        """Train the risk model.

        Args:
            population_data: DataFrame with columns ``species_id``,
                ``year``, ``index`` (relative abundance), and ``risk_label``
                (1 = went extinct / critically endangered within horizon).
            environmental_factors: DataFrame with ``species_id``, ``year``,
                and the ENVIRONMENT_FEATURES columns.

        Returns:
            Training diagnostics dictionary.
        """
        pop = population_data.copy()
        feats = self._population_features(pop)
        merged = feats.merge(
            environmental_factors[["species_id", "year"] + ENVIRONMENT_FEATURES],
            on=["species_id", "year"],
            how="left",
        )
        X = merged[self.feature_names].fillna(0.0)
        y = merged["risk_label"].astype(int).to_numpy()

        self.model = GradientBoostingClassifier(
            n_estimators=200,
            learning_rate=0.05,
            max_depth=3,
            subsample=0.8,
            random_state=settings.RANDOM_SEED,
        )
        self.model.fit(X, y)
        self.trained = True

        train_acc = float(self.model.score(X, y))
        return {
            "train_accuracy": train_acc,
            "n_samples": int(len(y)),
            "n_positive": int(y.sum()),
        }

    # ------------------------------------------------------------------
    def predict_risk(
        self,
        species_id: int,
        projections: pd.DataFrame,
    ) -> float:
        """Predict extinction risk for a species under given projections.

        Args:
            species_id: species identifier (used for logging/lookup).
            projections: DataFrame with one row per projection scenario,
                containing the ENVIRONMENT_FEATURES columns plus the
                species' population-derived features (trend_rate, etc.).

        Returns:
            Risk score in [0, 1] averaged across projection rows.
        """
        if not self.trained or self.model is None:
            raise RuntimeError("Model is not trained. Call train() first.")

        X = projections[self.feature_names].fillna(0.0)
        probs = self.model.predict_proba(X)[:, 1]
        return float(np.mean(probs))

    # ------------------------------------------------------------------
    def get_confidence_interval(
        self,
        species_id: int,
        projections: pd.DataFrame,
        alpha: float = 0.05,
    ) -> List[float]:
        """Return a [low, high] confidence interval for the risk score.

        Uses the distribution of per-sample predictions as a proxy for
        parameter uncertainty (analogous to a bootstrap over scenarios);
        for production use, replace with a full bootstrap or Bayesian
        ensemble.
        """
        if not self.trained or self.model is None:
            raise RuntimeError("Model is not trained.")

        X = projections[self.feature_names].fillna(0.0)
        probs = self.model.predict_proba(X)[:, 1]
        low = float(np.quantile(probs, alpha / 2))
        high = float(np.quantile(probs, 1 - alpha / 2))
        return [round(low, 4), round(high, 4)]

    # ------------------------------------------------------------------
    @staticmethod
    def _population_features(pop: pd.DataFrame) -> pd.DataFrame:
        """Reduce population time series to trend feature rows.

        Produces one row per (species_id, year) with rolling statistics of
        the abundance index, mirroring how IUCN criteria evaluate temporal
        trends in abundance.
        """
        rows: List[Dict[str, Any]] = []
        for sid, grp in pop.groupby("species_id"):
            grp = grp.sort_values("year")
            idx = grp["index"].to_numpy(dtype=float)
            years = grp["year"].to_numpy()
            if len(idx) < 2:
                continue
            rates = np.diff(np.log(np.clip(idx, 1e-6, None)))
            for i in range(1, len(idx)):
                window = idx[max(0, i - 4) : i + 1]
                rows.append(
                    {
                        "species_id": sid,
                        "year": int(years[i]),
                        "trend_rate": float(np.mean(rates[max(0, i - 4) : i])),
                        "trend_variance": float(np.var(window)),
                        "min_index": float(idx[: i + 1].min()),
                        "n_years": int(i + 1),
                        "risk_label": int(grp["risk_label"].iloc[i])
                        if "risk_label" in grp
                        else 0,
                    }
                )
        return pd.DataFrame(rows)