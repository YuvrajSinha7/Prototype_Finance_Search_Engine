FROM python:3.11-slim

WORKDIR /app

# Copy the requirements file and install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the entire project (backend and frontend)
COPY . .

# Expose port (Cloud Run uses the PORT environment variable)
EXPOSE 8000

# Command to run the application using uvicorn
CMD uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8000}
