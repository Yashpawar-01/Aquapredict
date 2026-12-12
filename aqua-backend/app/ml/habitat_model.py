"""Habitat suitability model.

Scientific approach
-------------------
Species distribution models (SDMs) correlate known occurrence records with
environmental conditions to estimate the probability that a location can
support a viable population. This module implements an ensemble of:

* **RandomForest** - a bagged tree ensemble, robust to noisy presence-only
  data and non-linear responses; provides out-of-bag estimates.
* **XGBoost** - gradient-boosted trees, typically the strongest single
  performer on tabular SDM benchmarks (e.g. the "Corals" / "Boruta" style
  ecological datasets used in sdmtools literature).

Presence-only data requires *background/pseudo-absence* points; we sample
background points from the study-area bounding box, the standard approach
when true absences are unknown (e.g. GBIF-derived data).

Spatial cross-validation
------------------------
Random CV folds leak spatial autocorrelation and inflate accuracy. The
``spatial_cv_splits`` helper blocks the study area into spatial folds so
held-out folds are geographically separated from training folds, giving
honest generalization estimates (block CV, per Valavi et al. 2019).
"""
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional, Tuple

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import roc_auc_score

try:
    from xgboost import XGBClassifier

    _HAS_XGBOOST = True
except ImportError:  # pragma: no cover
    _HAS_XGBOOST = False

from app.config import settings

# Environmental features used by the model.
FEATURE_COLUMNS: List[str] = [
    "sea_surface_temp",
    "water_temp_depth",
    "dissolved_oxygen",
    "ph",
    "salinity",
    "current_speed",
    "depth",
]


@dataclass
class HabitatSuitabilityModel:
    """Ensemble habitat suitability model (RandomForest + XGBoost).

    Attributes:
        rf: the RandomForest component.
        xgb: the XGBoost component (None if xgboost is unavailable).
        feature_columns: names of environmental features, in order.
    """

    rf: Optional[RandomForestClassifier] = None
    xgb: Optional[Any] = None
    feature_columns: List[str] = field(default_factory=lambda: list(FEATURE_COLUMNS))
    trained: bool = False

    # ------------------------------------------------------------------
    def train(
        self,
        occurrences: pd.DataFrame,
        environmental_data: pd.DataFrame,
        n_background: int = 1000,
    ) -> Dict[str, float]:
        """Train the ensemble on presence records plus background points.

        Args:
            occurrences: DataFrame with columns ``latitude``, ``longitude``
                (presence records, e.g. from GBIF).
            environmental_data: DataFrame containing the FEATURE_COLUMNS
                plus ``latitude``/``longitude`` for nearest-neighbour joins.
            n_background: number of pseudo-absence background points to
                sample from the occurrence bounding box.

        Returns:
            Dictionary with training diagnostics (AUC on training data).
        """
        rng = np.random.default_rng(settings.RANDOM_SEED)

        # 1. Sample background (pseudo-absence) points across the bbox.
        lat_min, lat_max = occurrences["latitude"].min(), occurrences["latitude"].max()
        lon_min, lon_max = occurrences["longitude"].min(), occurrences["longitude"].max()
        bg = pd.DataFrame(
            {
                "latitude": rng.uniform(lat_min, lat_max, n_background),
                "longitude": rng.uniform(lon_min, lon_max, n_background),
            }
        )
        bg["presence"] = 0
        occ = occurrences[["latitude", "longitude"]].copy()
        occ["presence"] = 1
        points = pd.concat([occ, bg], ignore_index=True)

        # 2. Join environmental conditions via nearest observation.
        X = self._join_environment(points, environmental_data)
        y = X.pop("presence").to_numpy()
        X = X[self.feature_columns].fillna(X[self.feature_columns].median())

        # 3. Fit both components.
        self.rf = RandomForestClassifier(
            n_estimators=300,
            max_depth=12,
            min_samples_leaf=5,
            class_weight="balanced",
            random_state=settings.RANDOM_SEED,
            n_jobs=-1,
        )
        self.rf.fit(X, y)

        if _HAS_XGBOOST:
            self.xgb = XGBClassifier(
                n_estimators=400,
                max_depth=6,
                learning_rate=0.05,
                subsample=0.8,
                colsample_bytree=0.8,
                eval_method="reg:logistic",
                tree_method="hist",
                random_state=settings.RANDOM_SEED,
            )
            self.xgb.fit(X, y)

        self.trained = True
        preds = self.rf.predict_proba(X)[:, 1]
        return {"train_auc": float(roc_auc_score(y, preds)), "n_samples": int(len(y))}

    # ------------------------------------------------------------------
    def predict(self, environment_grid: pd.DataFrame) -> np.ndarray:
        """Predict suitability in [0, 1] for each row of an environment grid.

        Args:
            environment_grid: DataFrame with the FEATURE_COLUMNS (and
                optionally latitude/longitude for nearest-neighbour joins).

        Returns:
            Array of ensemble suitability scores, one per grid cell.
        """
        if not self.trained or self.rf is None:
            raise RuntimeError("Model is not trained. Call train() first.")

        X = environment_grid[self.feature_columns].fillna(
            environment_grid[self.feature_columns].median()
        )
        rf_scores = self.rf.predict_proba(X)[:, 1]
        if self.xgb is not None:
            xgb_scores = self.xgb.predict_proba(X)[:, 1]
            return (rf_scores + xgb_scores) / 2.0
        return rf_scores

    # ------------------------------------------------------------------
    def get_feature_importance(self) -> Dict[str, float]:
        """Return mean feature importance across ensemble members.

        Importance is measured as mean impurity decrease (RF) / gain (XGB),
        averaged and normalized to sum to 1 - useful for interpreting which
        environmental drivers control the predicted niche.
        """
        if not self.trained or self.rf is None:
            raise RuntimeError("Model is not trained.")

        rf_imp = pd.Series(self.rf.feature_importances_, index=self.feature_columns)
        if self.xgb is not None:
            xgb_imp = pd.Series(self.xgb.feature_importances_, index=self.feature_columns)
            combined = (rf_imp + xgb_imp) / 2.0
        else:
            combined = rf_imp
        combined = combined / combined.sum()
        return combined.sort_values(ascending=False).to_dict()

    # ------------------------------------------------------------------
    @staticmethod
    def _join_environment(
        points: pd.DataFrame, environmental_data: pd.DataFrame
    ) -> pd.DataFrame:
        """Attach the nearest environmental observation to each point.

        Uses a simple Euclidean lat/lon nearest-neighbour join; for large
        datasets replace with a PostGIS KNN or KD-tree join.
        """
        env = environmental_data.reset_index(drop=True)
        env_lat = env["latitude"].to_numpy()
        env_lon = env["longitude"].to_numpy()

        joined_rows = []
        for _, pt in points.iterrows():
            dist = (env_lat - pt["latitude"]) ** 2 + (env_lon - pt["longitude"]) ** 2
            nearest = env.iloc[int(np.argmin(dist))]
            row = {col: nearest.get(col) for col in FEATURE_COLUMNS}
            row["presence"] = pt["presence"]
            joined_rows.append(row)
        return pd.DataFrame(joined_rows)


def spatial_cv_splits(
    coordinates: pd.DataFrame, n_folds: int = 5, block_size: float = 2.0
) -> List[Tuple[np.ndarray, np.ndarray]]:
    """Generate spatially-blocked cross-validation splits.

    Divides the coordinate space into a grid of ``block_size``-degree cells
    and assigns whole blocks to folds, so training and test locations are
    spatially separated. This mitigates spatial autocorrelation leakage,
    a well-known source of optimistic SDM performance estimates.

    Args:
        coordinates: DataFrame with ``latitude`` and ``longitude`` columns.
        n_folds: number of folds.
        block_size: grid cell size in degrees.

    Returns:
        List of (train_indices, test_indices) arrays, one per fold.
    """
    rng = np.random.default_rng(settings.RANDOM_SEED)
    lat_cell = np.floor(coordinates["latitude"].to_numpy() / block_size).astype(int)
    lon_cell = np.floor(coordinates["longitude"].to_numpy() / block_size).astype(int)

    # Unique blocks, shuffled, then round-robin assigned to folds.
    blocks = np.unique(np.stack([lat_cell, lon_cell], axis=1), axis=0)
    rng.shuffle(blocks)
    fold_of_block = {tuple(b): i % n_folds for i, b in enumerate(blocks)}

    point_folds = np.array(
        [fold_of_block[(la, lo)] for la, lo in zip(lat_cell, lon_cell)]
    )
    all_idx = np.arange(len(coordinates))

    splits: List[Tuple[np.ndarray, np.ndarray]] = []
    for f in range(n_folds):
        test_idx = all_idx[point_folds == f]
        train_idx = all_idx[point_folds != f]
        if len(test_idx) > 0 and len(train_idx) > 0:
            splits.append((train_idx, test_idx))
    return splits