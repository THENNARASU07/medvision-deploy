FROM python:3.12-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy source
COPY . .

# Init DB and start server
CMD ["sh", "-c", "python -c 'from app.models.database import init_db; init_db()' && uvicorn app.main:app --host 0.0.0.0 --port 8000"]

EXPOSE 8000
