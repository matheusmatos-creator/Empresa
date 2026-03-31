# Disparo Automatico de Email via Google Sheets

Monitora uma planilha do Google Sheets e envia emails automaticamente via Gmail quando novas linhas sao adicionadas.

## Estrutura da Planilha

A planilha deve ter as colunas (na primeira linha como cabecalho):

| Nome | Email | Valor |
|------|-------|-------|
| Joao | joao@email.com | 150.00 |

## Configuracao

### 1. Credenciais do Google

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um projeto (ou use um existente)
3. Ative as APIs: **Google Sheets API** e **Gmail API**
4. Crie credenciais:
   - **Service Account** (recomendado para servidores) ou
   - **OAuth 2.0 Client ID** (para uso local)
5. Baixe o arquivo `credentials.json` e coloque na raiz do projeto

> Se usar Service Account, compartilhe a planilha com o email da service account.

### 2. Variaveis de Ambiente

Copie o arquivo de exemplo e preencha:

```bash
cp .env.example .env
```

Edite o `.env`:
- `SPREADSHEET_ID`: ID da planilha (da URL: `docs.google.com/spreadsheets/d/{ID}/edit`)
- `GMAIL_SENDER`: seu email Gmail
- `CHECK_INTERVAL`: intervalo de verificacao em segundos (padrao: 30)

### 3. Instalacao

```bash
python -m venv venv
source venv/bin/activate  # Linux/Mac
pip install -r requirements.txt
```

### 4. Execucao

```bash
python sheets_monitor.py
```

Na primeira execucao, o navegador abrira para autenticacao OAuth (se nao usar service account).

## Como Funciona

1. O script verifica a planilha a cada N segundos
2. Compara com a ultima linha processada (salva em `.last_row.json`)
3. Para cada nova linha, envia um email usando o template HTML
4. Marca as linhas como processadas

## Personalizacao do Template

Edite o arquivo `template.html`. Os campos dinamicos disponiveis sao:
- `{nome}` - Nome do destinatario
- `{email}` - Email do destinatario
- `{valor}` - Valor associado
