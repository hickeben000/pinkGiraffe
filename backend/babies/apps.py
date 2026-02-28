from pathlib import Path

from django.apps import AppConfig
from django.conf import settings


class BabiesConfig(AppConfig):
    name = 'babies'

    def ready(self):
        # Ensure media/journal directory exists for image uploads
        media_root = Path(settings.MEDIA_ROOT)
        journal_dir = media_root / 'journal'
        journal_dir.mkdir(parents=True, exist_ok=True)
