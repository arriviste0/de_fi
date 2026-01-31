.PHONY: dev backend frontend sample

dev:
	docker compose up --build

backend:
	cd backend && uvicorn app.main:app --reload --port 8000

frontend:
	cd frontend && npm install && npm run dev

sample:
	python backend/scripts/generate_sample.py
