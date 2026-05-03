# Use official Python image
FROM python:3.11-slim

# Set working directory inside the container
WORKDIR /app

# 1. Copy requirements first!
# This takes advantage of Docker cache. If you only change code but not requirements,
# this step won't run again, saving time.
COPY requirements.txt .

# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt

# 2. Copy the rest of the backend code
# Since the Dockerfile is now INSIDE 'backend-server', we copy from current dir (.)
COPY . .

# Expose port
EXPOSE 8000

# Start the FastAPI server
# Assumes your main.py is inside the 'app' folder
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]