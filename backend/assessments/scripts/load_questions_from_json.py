"""
Utility script to load questions from a JSON file into the Question model.

Usage (from backend/):

    # 1. Place your JSON file at:
    #    assessments/milestone_survey_questions_data_only.json
    # 2. Run:
    #    python manage.py shell < assessments/scripts/load_questions_from_json.py
"""

import json
from pathlib import Path

from assessments.models import Question


def main() -> None:
    # JSON file path relative to this script
    json_path = Path(__file__).resolve().parent / "milestone_survey_questions_data_only.json"

    if not json_path.exists():
        raise SystemExit(
            f"JSON file not found at {json_path}.\n"
            "Place your milestone_survey_questions_data_only.json file there and run again."
        )

    data = json.loads(json_path.read_text(encoding="utf-8"))

    sections = data.get("sections", [])
    order = 1
    created = 0
    updated = 0

    for section in sections:
        age_months = section.get("age_months")  # May be None for some sections
        for q in section.get("questions", []):
            # Only import single_select questions (yes / not yet / not sure)
            if q.get("type") != "single_select":
                continue

            text = q.get("prompt", "").strip()
            if not text:
                continue

            obj, is_created = Question.objects.update_or_create(
                text=text,
                defaults={
                    "age_min_months": age_months,
                    "age_max_months": age_months,
                    "order": order,
                    "active": True,
                },
            )

            if is_created:
                created += 1
            else:
                updated += 1

            order += 1

    print(f"Questions import complete. Created: {created}, Updated: {updated}, Total processed: {created + updated}")


if __name__ == "__main__":
    main()
else:
    # When run via `python manage.py shell < script.py`, __name__ is not "__main__",
    # so we call main() unconditionally.
    main()

