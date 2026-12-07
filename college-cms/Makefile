.PHONY: install backend frontend test seed

install:
	python3 -m venv .venv
	.venv/bin/pip install -r backend/requirements.txt
	cd frontend && npm install

backend:
	cd backend && ../.venv/bin/python manage.py runserver

frontend:
	cd frontend && npm run dev

test:
	cd backend && ../.venv/bin/python manage.py test

seed:
	cd backend && ../.venv/bin/python manage.py seed_demo
