import os
from dotenv import load_dotenv

load_dotenv()

GOOGLE_CREDENTIALS_FILE = os.getenv("GOOGLE_CREDENTIALS_FILE", "credentials.json")
SPREADSHEET_ID = os.getenv("SPREADSHEET_ID")
SHEET_NAME = os.getenv("SHEET_NAME", "Pagina1")
GMAIL_SENDER = os.getenv("GMAIL_SENDER")
EMAIL_SUBJECT = os.getenv("EMAIL_SUBJECT", "Notificacao - {nome}")
CHECK_INTERVAL = int(os.getenv("CHECK_INTERVAL", "30"))
