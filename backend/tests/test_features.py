from ml.clean import OUTPUT_COLUMNS, OUTPUT_PATH
from ml.data_loader import DEFAULT_DATASET_PATH
from ml.features import REQUIRED_COLUMNS


def test_training_reads_the_cleaned_file():
    assert DEFAULT_DATASET_PATH == OUTPUT_PATH


def test_model_columns_match_the_cleaned_file():
    assert set(REQUIRED_COLUMNS) == set(OUTPUT_COLUMNS) - {"date_added"}
