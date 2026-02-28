"""
Seed sample products for the store. Run: python manage.py seed_store_products
Uses placeholder image URLs and example Amazon search links.
"""
from django.core.management.base import BaseCommand

from store.models import Product


SAMPLE_PRODUCTS = [
    # Stage 0 months (newborn)
    {
        'stage_months': 0,
        'title': 'Newborn Swaddle Blanket',
        'image_url': 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=newborn+swaddle+blanket',
        'order': 0,
    },
    {
        'stage_months': 0,
        'title': 'Baby Bottle Set',
        'image_url': 'https://images.unsplash.com/photo-1584305574647-0cc949a1c058?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=baby+bottle+set',
        'order': 1,
    },
    {
        'stage_months': 0,
        'title': 'Diaper Pail',
        'image_url': 'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=diaper+pail',
        'order': 2,
    },
    {
        'stage_months': 0,
        'title': 'Baby Monitor',
        'image_url': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=baby+monitor',
        'order': 3,
    },
    {
        'stage_months': 0,
        'title': 'Infant Car Seat',
        'image_url': 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=infant+car+seat',
        'order': 4,
    },
    # Stage 3 months
    {
        'stage_months': 3,
        'title': 'Teething Toys',
        'image_url': 'https://images.unsplash.com/photo-1587654780291-39cd540df758?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=teething+toys',
        'order': 0,
    },
    {
        'stage_months': 3,
        'title': 'Baby Gym Play Mat',
        'image_url': 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=baby+gym+play+mat',
        'order': 1,
    },
    {
        'stage_months': 3,
        'title': 'Rattle Set',
        'image_url': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=baby+rattle+set',
        'order': 2,
    },
    {
        'stage_months': 3,
        'title': 'Soft Books',
        'image_url': 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=baby+soft+books',
        'order': 3,
    },
    {
        'stage_months': 3,
        'title': 'Activity Center',
        'image_url': 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=baby+activity+center',
        'order': 4,
    },
    # Stage 6 months
    {
        'stage_months': 6,
        'title': 'Stacking Rings',
        'image_url': 'https://images.unsplash.com/photo-1587654780291-39cd540df758?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=stacking+rings+toy',
        'order': 0,
    },
    {
        'stage_months': 6,
        'title': 'Board Books',
        'image_url': 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=baby+board+books',
        'order': 1,
    },
    {
        'stage_months': 6,
        'title': 'Sippy Cup',
        'image_url': 'https://images.unsplash.com/photo-1584305574647-0cc949a1c058?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=sippy+cup',
        'order': 2,
    },
    {
        'stage_months': 6,
        'title': 'High Chair',
        'image_url': 'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=baby+high+chair',
        'order': 3,
    },
    {
        'stage_months': 6,
        'title': 'Push Walker',
        'image_url': 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=baby+push+walker',
        'order': 4,
    },
    # Stage 9 months
    {
        'stage_months': 9,
        'title': 'Shape Sorter',
        'image_url': 'https://images.unsplash.com/photo-1587654780291-39cd540df758?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=shape+sorter+toy',
        'order': 0,
    },
    {
        'stage_months': 9,
        'title': 'First Words Book',
        'image_url': 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=first+words+baby+book',
        'order': 1,
    },
    {
        'stage_months': 9,
        'title': 'Walking Shoes',
        'image_url': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=baby+walking+shoes',
        'order': 2,
    },
    {
        'stage_months': 9,
        'title': 'Blocks Set',
        'image_url': 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=baby+blocks+set',
        'order': 3,
    },
    {
        'stage_months': 9,
        'title': 'Ride-On Toy',
        'image_url': 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400',
        'amazon_url': 'https://www.amazon.com/s?k=baby+ride+on+toy',
        'order': 4,
    },
]


class Command(BaseCommand):
    help = 'Seed sample products for the store (stage 0, 3, 6, 9 months)'

    def add_arguments(self, parser):
        parser.add_argument(
            '--clear',
            action='store_true',
            help='Clear existing products before seeding',
        )

    def handle(self, *args, **options):
        if options['clear']:
            count = Product.objects.count()
            Product.objects.all().delete()
            self.stdout.write(self.style.WARNING(f'Deleted {count} existing products'))

        created = 0
        for item in SAMPLE_PRODUCTS:
            _, was_created = Product.objects.get_or_create(
                stage_months=item['stage_months'],
                title=item['title'],
                defaults={
                    'image_url': item['image_url'],
                    'amazon_url': item['amazon_url'],
                    'order': item['order'],
                    'active': True,
                },
            )
            if was_created:
                created += 1

        self.stdout.write(self.style.SUCCESS(f'Seeded {created} new products'))
