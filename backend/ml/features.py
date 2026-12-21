"""Single source of truth for column names and allowed categories.

They match dataset/processed/house_sales_clean.csv (see ml/clean.py).
"""

TARGET_COLUMN = "price"

NUMERIC_FEATURES = ["area_marla", "bedrooms", "bathrooms"]

CATEGORICAL_FEATURES = ["city", "location", "property_type"]

FEATURE_COLUMNS = NUMERIC_FEATURES + CATEGORICAL_FEATURES

REQUIRED_COLUMNS = FEATURE_COLUMNS + [TARGET_COLUMN]

# The only values present in the dataset, so the only ones a model can judge.
CITIES = ("Faisalabad", "Islamabad", "Karachi", "Lahore", "Rawalpindi")
PROPERTY_TYPES = (
    "House", "Flat", "Upper Portion", "Lower Portion", "Farm House", "Penthouse", "Room",
)

RANDOM_STATE = 42
TEST_SIZE = 0.2
