from django.contrib import admin
from .models import Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['title', 'stage_months', 'order', 'active']
    list_filter = ['stage_months', 'active']
    search_fields = ['title']
    ordering = ['stage_months', 'order']
