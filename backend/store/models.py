from django.db import models


class Product(models.Model):
    """Store product linked to a baby development stage. Managed via Django admin."""
    stage_months = models.PositiveSmallIntegerField(
        help_text='Development stage in months (0, 3, 6, 9) - matches BabyAssessment'
    )
    title = models.CharField(max_length=200)
    image_url = models.URLField(max_length=500)
    amazon_url = models.URLField(
        max_length=500,
        help_text='Full Amazon link (include affiliate tag, e.g. ?tag=yourname-20)'
    )
    order = models.PositiveSmallIntegerField(default=0)
    active = models.BooleanField(default=True)

    class Meta:
        ordering = ['stage_months', 'order', 'id']

    def __str__(self):
        return f'{self.title} (stage {self.stage_months}m)'
