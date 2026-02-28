"""
Add the example test customer. Run from project root (backend/) with:
  python manage.py shell < scripts/add_test_customer.py
Or: python manage.py shell
Then paste the two lines below.
"""
from customers.models import Customer

Customer.objects.get_or_create(
    email='john.doe@example.com',
    defaults={
        'first_name': 'John',
        'last_name': 'Doe',
        'phone_number': '123-456-7890',
    }
)
print('Test customer created or already exists.')
