from ml.data_loader import DEFAULT_DATASET_PATH
from ml.features import FEATURE_COLUMNS, REQUIRED_COLUMNS, TARGET_COLUMN
from ml.sources import COMMON_COLUMNS, OUTPUT_PATH


def test_training_reads_the_2026_file():
    assert DEFAULT_DATASET_PATH == OUTPUT_PATH


def test_model_columns_exist_in_the_cleaned_file():
    assert set(REQUIRED_COLUMNS) <= set(COMMON_COLUMNS)


def test_price_is_never_a_model_input():
    assert TARGET_COLUMN not in FEATURE_COLUMNS
    assert not any("price" in column for column in FEATURE_COLUMNS)
