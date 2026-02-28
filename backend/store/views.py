from rest_framework import generics

from .models import Product
from .serializers import ProductSerializer


class ProductList(generics.ListAPIView):
    """
    GET /api/store/products/?stage=<stage_months>
    Returns up to 10 active products for the given development stage.
    """
    serializer_class = ProductSerializer

    def get_queryset(self):
        stage = self.request.query_params.get('stage')
        qs = Product.objects.filter(active=True)
        if stage is not None:
            try:
                stage_int = int(stage)
                qs = qs.filter(stage_months=stage_int)
            except ValueError:
                pass
        return qs[:10]
