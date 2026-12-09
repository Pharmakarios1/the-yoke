FROM python:3.14-slim

# Prevent Python from writing bytecode and buffering logs
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# Install dependencies
COPY requirements.txt .

RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r requirements.txt

# Create a dedicated non-root user
RUN addgroup --system appgroup \
    && adduser --system --ingroup appgroup appuser

# Copy application code and migration configuration
COPY app/ ./app/
COPY migrations/ ./migrations/
COPY alembic.ini .

# Give the application user ownership of the application
RUN chown -R appuser:appgroup /app

USER appuser

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]