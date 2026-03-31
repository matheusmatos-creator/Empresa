import base64
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from pathlib import Path

from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from google.auth.transport.requests import Request
from googleapiclient.discovery import build

from config import GOOGLE_CREDENTIALS_FILE, GMAIL_SENDER, EMAIL_SUBJECT

SCOPES_GMAIL = ["https://www.googleapis.com/auth/gmail.send"]
TEMPLATE_PATH = Path(__file__).parent / "template.html"


def get_gmail_service():
    creds = None
    token_path = Path(__file__).parent / "token_gmail.json"

    if token_path.exists():
        creds = Credentials.from_authorized_user_file(str(token_path), SCOPES_GMAIL)

    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            flow = InstalledAppFlow.from_client_secrets_file(
                GOOGLE_CREDENTIALS_FILE, SCOPES_GMAIL
            )
            creds = flow.run_local_server(port=0)
        token_path.write_text(creds.to_json())

    return build("gmail", "v1", credentials=creds)


def send_email(nome: str, email: str, valor: str):
    """Envia email usando template HTML com campos dinamicos."""
    service = get_gmail_service()

    template = TEMPLATE_PATH.read_text(encoding="utf-8")
    html_body = template.format(nome=nome, email=email, valor=valor)
    subject = EMAIL_SUBJECT.format(nome=nome, email=email, valor=valor)

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = GMAIL_SENDER
    msg["To"] = email
    msg.attach(MIMEText(html_body, "html"))

    raw = base64.urlsafe_b64encode(msg.as_bytes()).decode()
    service.users().messages().send(
        userId="me", body={"raw": raw}
    ).execute()

    print(f"  -> Email enviado para {email} ({nome})")
