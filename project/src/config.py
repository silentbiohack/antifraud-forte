import os

DATA_PATH = r"C:\Users\Palea\Desktop\Forte\project\src\транзакции_в_Мобильном_интернет_Банкинге.csv"

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), os.pardir))
MODELS_DIR = os.path.join(PROJECT_ROOT, "models")
REPORTS_DIR = os.path.join(PROJECT_ROOT, "reports")

DEFAULT_THRESHOLD = 0.5
RANDOM_STATE = 42

TRAIN_RATIO = 0.7
VAL_RATIO = 0.15
TEST_RATIO = 0.15

DATETIME_COL = "transdatetime"
DATE_COL = "transdate"
TARGET_COL = "target"

ID_COLS = ["cst_dim_id", "docno", "direction"]

# Бизнес-параметры: стоимость FP и выгода TP
FP_COST = 500.0
TP_BENEFIT = 50000.0

os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(REPORTS_DIR, exist_ok=True)