import json
import time
from pathlib import Path

import gspread
from google.oauth2.service_account import Credentials as ServiceCredentials
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from google.auth.transport.requests import Request

from config import GOOGLE_CREDENTIALS_FILE, SPREADSHEET_ID, SHEET_NAME, CHECK_INTERVAL
from gmail_sender import send_email

SCOPES_SHEETS = [
    "https://www.googleapis.com/auth/spreadsheets.readonly",
]
STATE_FILE = Path(__file__).parent / ".last_row.json"


def get_sheets_client():
    """Autentica no Google Sheets (suporta service account e OAuth)."""
    creds_path = Path(GOOGLE_CREDENTIALS_FILE)
    creds_data = json.loads(creds_path.read_text())

    # Service account
    if creds_data.get("type") == "service_account":
        creds = ServiceCredentials.from_service_account_file(
            str(creds_path), scopes=SCOPES_SHEETS
        )
        return gspread.authorize(creds)

    # OAuth (credenciais de usuario)
    token_path = Path(__file__).parent / "token_sheets.json"
    creds = None

    if token_path.exists():
        creds = Credentials.from_authorized_user_file(str(token_path), SCOPES_SHEETS)

    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            flow = InstalledAppFlow.from_client_secrets_file(
                str(creds_path), SCOPES_SHEETS
            )
            creds = flow.run_local_server(port=0)
        token_path.write_text(creds.to_json())

    return gspread.authorize(creds)


def load_last_row() -> int:
    """Carrega o indice da ultima linha processada."""
    if STATE_FILE.exists():
        data = json.loads(STATE_FILE.read_text())
        return data.get("last_row", 0)
    return 0


def save_last_row(row: int):
    """Salva o indice da ultima linha processada."""
    STATE_FILE.write_text(json.dumps({"last_row": row}))


def get_sheet():
    """Retorna a worksheet configurada."""
    client = get_sheets_client()
    spreadsheet = client.open_by_key(SPREADSHEET_ID)
    return spreadsheet.worksheet(SHEET_NAME)


def check_new_rows():
    """Verifica novas linhas e envia emails."""
    sheet = get_sheet()
    all_rows = sheet.get_all_records()
    total = len(all_rows)
    last_processed = load_last_row()

    if total <= last_processed:
        return 0

    new_rows = all_rows[last_processed:]
    sent = 0

    for row in new_rows:
        nome = str(row.get("nome", row.get("Nome", "")))
        email = str(row.get("email", row.get("Email", "")))
        valor = str(row.get("valor", row.get("Valor", "")))

        if not email:
            print(f"  [!] Linha sem email, pulando: {row}")
            continue

        try:
            send_email(nome, email, valor)
            sent += 1
        except Exception as e:
            print(f"  [ERRO] Falha ao enviar para {email}: {e}")

    save_last_row(total)
    return sent


def run():
    """Loop principal de monitoramento."""
    print(f"Monitorando planilha a cada {CHECK_INTERVAL}s...")
    print(f"Spreadsheet ID: {SPREADSHEET_ID}")
    print(f"Aba: {SHEET_NAME}")
    print("-" * 50)

    # Marca as linhas existentes como ja processadas na primeira execucao
    last = load_last_row()
    if last == 0:
        sheet = get_sheet()
        existing = len(sheet.get_all_records())
        if existing > 0:
            save_last_row(existing)
            print(f"Linhas existentes ignoradas: {existing}")
            print("Apenas novas linhas dispararao emails.")
    print("Aguardando novas linhas...\n")

    while True:
        try:
            sent = check_new_rows()
            if sent > 0:
                print(f"[OK] {sent} email(s) enviado(s)\n")
        except Exception as e:
            print(f"[ERRO] {e}\n")

        time.sleep(CHECK_INTERVAL)


if __name__ == "__main__":
    run()
