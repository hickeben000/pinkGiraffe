from rest_framework import serializers

from .models import Product


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ['id', 'stage_months', 'title', 'image_url', 'amazon_url', 'order']
