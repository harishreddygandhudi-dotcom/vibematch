#!/bin/bash
# Deployment script for Railway

# Install dependencies
pip install -r requirements.txt

# Start services via docker-compose
docker-compose -f docker-compose.prod.yml up -d

# Start API server
python api.py
