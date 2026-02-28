# Pink Giraffe – Django Backend (Baby Growth Tracking)

## Setup (first time)

1. **Activate the virtual environment** (do this whenever you open a new terminal):
   - **Windows (PowerShell):** `.\myvenv\Scripts\Activate.ps1`
   - **Windows (CMD):** `myvenv\Scripts\activate.bat`
   - **macOS/Linux:** `source myvenv/bin/activate`

2. **Install dependencies** (if you cloned the repo without the venv):
   ```bash
   pip install -r requirements.txt
   ```

## Create superuser (admin login)

Run once to create an admin user for http://localhost:8000/admin/

**Interactive (you type username/email/password):**
```bash
python manage.py createsuperuser
```

**Non-interactive (set password via environment variable):**
```bash
# Windows PowerShell
$env:DJANGO_SUPERUSER_PASSWORD = "YourSecurePassword"
python manage.py createsuperuser --noinput --username admin --email admin@example.com
```

## Load milestone questions (required for Baby Progress tab)

On a **fresh database**, the Baby Progress tab will show no questions until you load them:

```bash
# From the backend/ directory:
python manage.py shell < assessments/scripts/load_questions_from_json.py
```

You should see: `Questions import complete. Created: X, Updated: Y, ...`

## Run the development server

```bash
python manage.py runserver 0.0.0.0:8000
```

- **Django welcome:** http://localhost:8000/
- **Admin:** http://localhost:8000/admin/
- **Users API:** http://localhost:8000/api/users/
- **Babies API:** http://localhost:8000/api/babies/
- **Baby progress:** http://localhost:8000/api/babies/progress/
- **Questionnaire (questions/answers/stage):**
  - http://localhost:8000/api/assessments/questions/
  - http://localhost:8000/api/assessments/answers/?baby=<baby_uuid>
  - http://localhost:8000/api/assessments/submit/
  - http://localhost:8000/api/assessments/baby/<baby_uuid>/
- **Milestones:**  
  http://localhost:8000/api/babies/milestones/language/  
  http://localhost:8000/api/babies/milestones/motor/  
  http://localhost:8000/api/babies/milestones/cognitive/  
  http://localhost:8000/api/babies/milestones/social-emotional/

## Questionnaire notes

- Questions are **yes/no** (boolean).
- Submitting answers **overwrites** prior answers for the same (baby, question).
- Current stage algorithm (initial version): **overall stage = max `age_min_months` among questions answered YES**.

## After changing `models.py`

```bash
python manage.py makemigrations
python manage.py migrate
```

## Quick reference

| Task              | Command |
|-------------------|--------|
| Activate venv     | `.\myvenv\Scripts\Activate.ps1` (Windows) or `source myvenv/bin/activate` (macOS/Linux) |
| Create superuser  | `python manage.py createsuperuser` |
| Load questions    | `python manage.py shell < assessments/scripts/load_questions_from_json.py` |
| Update DB tables  | `python manage.py makemigrations && python manage.py migrate` |
| Run server        | `python manage.py runserver 0.0.0.0:8000` |
