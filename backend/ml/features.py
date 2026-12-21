"""Single source of truth for column names and allowed categories."""

TARGET_COLUMN = "price"

NUMERIC_FEATURES = ["area_marla", "bedrooms", "bathrooms"]

# sublocation is optional (a phase or block inside the locality).
CATEGORICAL_FEATURES = ["city", "location", "sublocation", "property_type"]

FEATURE_COLUMNS = NUMERIC_FEATURES + CATEGORICAL_FEATURES

REQUIRED_COLUMNS = FEATURE_COLUMNS + [TARGET_COLUMN]

# Values present in the data. Which city and type pairs have enough rows to be
# offered is decided from the training data and stored with the model.
CITIES = ("Faisalabad", "Islamabad", "Karachi", "Lahore", "Rawalpindi")
PROPERTY_TYPES = (
    "House", "Flat", "Upper Portion", "Lower Portion", "Farm House", "Penthouse", "Room",
)

MIN_SUPPORTED_ROWS = 50  # training rows needed to offer a city and property type
FEW_LOCALITY_ROWS = 20  # below this a locality estimate carries a warning

FEW_TYPE_ROWS = 5  # below this, too few homes of the requested type in the locality

RANDOM_STATE = 42
TEST_SIZE = 0.2
